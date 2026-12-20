-- 002. Positive minor units only, no minting or external settlement.
create or replace function wz.post(p_nation text,p_actor text,p_request uuid,p_from uuid,p_to uuid,p_amount bigint,p_reverse uuid default null)
returns uuid language plpgsql as $$
declare src wz.accounts; dst wz.accounts; prior wz.ledger_transactions; result uuid;
begin
 if p_amount is null or p_amount<=0 or p_from=p_to then raise exception 'Invalid transfer' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_nation||p_actor||p_request::text,0));
 perform 1 from wz.citizenships c join wz.nations n on n.id=c.nation_id where c.user_id=p_actor and c.nation_id=p_nation and c.active and n.status='active' for share;
 if not found then raise exception 'Forbidden' using errcode='42501'; end if;
 select * into prior from wz.ledger_transactions where nation_id=p_nation and actor=p_actor and request_id=p_request;
 if found then
  if (prior.source_id,prior.dest_id,prior.amount,prior.reversal_of) is distinct from (p_from,p_to,p_amount,p_reverse) then raise exception 'Request conflict' using errcode='23505'; end if;
  return prior.id;
 end if;
 perform 1 from wz.accounts where nation_id=p_nation and id in (p_from,p_to) order by id for update;
 select * into src from wz.accounts where id=p_from and nation_id=p_nation;
 select * into dst from wz.accounts where id=p_to and nation_id=p_nation;
 if src.owner_id is distinct from p_actor or dst.id is null or src.kind<>'citizen' or dst.kind<>'citizen' or src.currency_id<>dst.currency_id or src.currency_id='legacy-cr' then
  raise exception 'Forbidden' using errcode='42501';
 end if;
 if not exists(select 1 from wz.citizenships where user_id=dst.owner_id and nation_id=p_nation and active) then raise exception 'Inactive' using errcode='42501'; end if;
 if p_reverse is not null and not exists(select 1 from wz.ledger_transactions where id=p_reverse and nation_id=p_nation and source_id=p_to and dest_id=p_from and amount=p_amount and reversal_of is null) then
  raise exception 'Invalid reversal' using errcode='22023';
 end if;
 if src.balance<p_amount then raise exception 'Insufficient funds' using errcode='23514'; end if;
 insert into wz.ledger_transactions(nation_id,currency_id,actor,request_id,source_id,dest_id,amount,reversal_of)
 values(p_nation,src.currency_id,p_actor,p_request,p_from,p_to,p_amount,p_reverse) returning id into result;
 update wz.accounts set balance=balance-p_amount where id=p_from;
 update wz.accounts set balance=balance+p_amount where id=p_to;
 insert into wz.ledger_entries values(p_nation,src.currency_id,result,p_from,-p_amount),(p_nation,src.currency_id,result,p_to,p_amount);
 insert into wz.audit_events(actor,kind,details) values(p_actor,'virtual.post',jsonb_build_object('tx',result,'nation',p_nation));
 return result;
end $$;
revoke all on function wz.post(text,text,uuid,uuid,uuid,bigint,uuid) from public;
insert into wz.versions values(2) on conflict do nothing;