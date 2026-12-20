create table if not exists wz.world_clock(
 nation_id text not null,city_id text not null,epoch timestamptz not null default now(),
 rate integer not null default 12 check(rate between 1 and 60),seed integer not null default 8319,
 primary key(nation_id,city_id),foreign key(nation_id,city_id) references wz.cities(nation_id,id));
insert into wz.world_clock(nation_id,city_id) values ('aureon','aureon-city') on conflict do nothing;
create table if not exists wz.simulation_checkpoints(
 nation_id text,city_id text,tick bigint not null,state jsonb not null,
 primary key(nation_id,city_id),foreign key(nation_id,city_id) references wz.world_clock);
create table if not exists wz.world_events(
 nation_id text,city_id text,slot bigint,body jsonb not null,
 primary key(nation_id,city_id,slot),foreign key(nation_id,city_id) references wz.world_clock);
create table if not exists wz.transit_services(
 nation_id text,city_id text,user_id text,leg bigint not null,boarded_at timestamptz not null default now(),
 primary key(nation_id,city_id,user_id),foreign key(nation_id,city_id,user_id) references wz.mobility_sessions);
revoke all on wz.world_clock,wz.world_events,wz.simulation_checkpoints,wz.transit_services from public;
insert into wz.versions values(7) on conflict do nothing;
