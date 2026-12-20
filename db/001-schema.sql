-- 001. Additive only. All application references use the wz namespace.
create schema if not exists wz;
create table if not exists wz.versions(version int primary key, installed_at timestamptz not null default now());
create table if not exists wz.worlds(id text primary key,name text unique not null);
create table if not exists wz.nations(id text primary key,world_id text not null references wz.worlds,name text not null,status text not null default 'active' check(status in ('active','suspended')),unique(world_id,name));
create table if not exists wz.currencies(id text primary key,world_id text not null references wz.worlds,ticker text not null check(ticker ~ '^[A-Z0-9]{2,12}$'),scope text not null check(scope in ('world','nation','legacy')),unique(world_id,ticker));
create table if not exists wz.nation_currencies(nation_id text references wz.nations,currency_id text references wz.currencies,primary key(nation_id,currency_id));
create table if not exists wz.cities(nation_id text references wz.nations,id text,name text not null,capital boolean not null default false,primary key(nation_id,id));
create unique index if not exists one_capital on wz.cities(nation_id) where capital;
create table if not exists wz.users(id text primary key,created_at timestamptz default now());
create table if not exists wz.citizenships(nation_id text references wz.nations,user_id text references wz.users,active boolean not null default true,primary key(nation_id,user_id));
create index if not exists citizen_user on wz.citizenships(user_id,nation_id);
create table if not exists wz.nation_founders(nation_id text,user_id text,primary key(nation_id,user_id),foreign key(nation_id,user_id) references wz.citizenships);
create table if not exists wz.roles(id text primary key,global_role boolean not null,unique(id,global_role));
create table if not exists wz.role_assignments(user_id text not null references wz.users,role_id text not null,nation_id text references wz.nations,global_role boolean generated always as (nation_id is null) stored,foreign key(role_id,global_role) references wz.roles(id,global_role),foreign key(nation_id,user_id) references wz.citizenships,unique nulls not distinct(user_id,role_id,nation_id));
create table if not exists wz.game_sessions(nation_id text primary key references wz.nations,legacy_id int not null unique references public.genesis);
-- Retain a single writer. These national projections follow the live JSON, including future ticks.
create or replace view wz.residents as
 select s.nation_id, (a.ord-1)::int as legacy_index,s.nation_id||':agent:'||(a.ord-1) as id,a.data
 from wz.game_sessions s join public.genesis g on g.id=s.legacy_id
 cross join lateral jsonb_array_elements(g.state->'agents') with ordinality a(data,ord);
create or replace view wz.legacy_profiles as
 select s.nation_id,p.key user_id,p.value profile from wz.game_sessions s join public.genesis g on g.id=s.legacy_id cross join lateral jsonb_each(g.state->'users') p;
create table if not exists wz.audit_events(id bigint generated always as identity primary key,actor text not null,kind text not null,details jsonb not null,created_at timestamptz default now());
create table if not exists wz.fee_policies(kind text,version int check(version>0),bps int not null check(bps between 0 and 10000),active boolean not null default false,primary key(kind,version));
create unique index if not exists one_active_policy on wz.fee_policies(kind) where active;
create or replace function wz.audit_control() returns trigger language plpgsql as $$
begin
 insert into wz.audit_events(actor,kind,details) values(session_user,tg_table_name||'.'||tg_op,jsonb_build_object('before',to_jsonb(old),'after',to_jsonb(new)));
 return null;
end $$;
create or replace trigger audit_roles after insert or update or delete on wz.role_assignments for each row execute function wz.audit_control();
create or replace trigger audit_founders after insert or update or delete on wz.nation_founders for each row execute function wz.audit_control();
create or replace trigger audit_fees after insert or update or delete on wz.fee_policies for each row execute function wz.audit_control();
create table if not exists wz.accounts(
 id uuid primary key default gen_random_uuid(),nation_id text not null,currency_id text not null,
 kind text not null check(kind in ('citizen','company','national_treasury','founder_profit','world_corporate','reserve')),
 owner_id text,balance bigint not null default 0 check(balance>=0),
 foreign key(nation_id,owner_id) references wz.citizenships,
 foreign key(nation_id,currency_id) references wz.nation_currencies,
 check((kind in ('citizen','founder_profit'))=(owner_id is not null)),
 unique(nation_id,currency_id,id));
create index if not exists account_owner on wz.accounts(nation_id,owner_id);
create table if not exists wz.ledger_transactions(
 id uuid primary key default gen_random_uuid(),nation_id text not null,currency_id text not null,actor text not null,
 request_id uuid not null,source_id uuid not null,dest_id uuid not null,amount bigint not null check(amount>0),
 reversal_of uuid unique references wz.ledger_transactions,created_at timestamptz default now(),
 check(source_id<>dest_id),foreign key(nation_id,actor) references wz.citizenships,
 foreign key(nation_id,currency_id,source_id) references wz.accounts(nation_id,currency_id,id),
 foreign key(nation_id,currency_id,dest_id) references wz.accounts(nation_id,currency_id,id),
 unique(nation_id,actor,request_id),unique(nation_id,currency_id,id));
create table if not exists wz.ledger_entries(
 nation_id text not null,currency_id text not null,tx_id uuid,account_id uuid,delta bigint not null check(delta<>0),
 primary key(tx_id,account_id),foreign key(nation_id,currency_id,tx_id) references wz.ledger_transactions(nation_id,currency_id,id),
 foreign key(nation_id,currency_id,account_id) references wz.accounts(nation_id,currency_id,id));
create index if not exists ledger_history on wz.ledger_entries(account_id,tx_id);
create or replace function wz.check_journal() returns trigger language plpgsql as $$
declare target uuid; ok boolean;
begin
 if tg_table_name='ledger_entries' then target:=new.tx_id; else target:=new.id; end if;
 select count(*)=2 and sum(e.delta)=0 and bool_and(
   (e.account_id=t.source_id and e.delta=-t.amount) or (e.account_id=t.dest_id and e.delta=t.amount))
 into ok from wz.ledger_transactions t join wz.ledger_entries e on e.tx_id=t.id where t.id=target;
 if not ok then raise exception 'Unbalanced transaction' using errcode='23514'; end if;
 return null;
end $$;
create or replace function wz.immutable() returns trigger language plpgsql as $$
begin raise exception 'Append only' using errcode='23514'; end $$;
do $$ declare tbl text;
begin
 foreach tbl in array array['ledger_transactions','ledger_entries','audit_events'] loop
  execute format('create or replace trigger immutable_rows before update or delete on wz.%I for each row execute function wz.immutable()',tbl);
  if tbl<>'audit_events' and not exists(select 1 from pg_trigger where tgrelid=('wz.'||tbl)::regclass and tgname='balanced') then
   execute format('create constraint trigger balanced after insert on wz.%I deferrable initially deferred for each row execute function wz.check_journal()',tbl);
  end if;
 end loop;
end $$;
insert into wz.versions values(1) on conflict do nothing;