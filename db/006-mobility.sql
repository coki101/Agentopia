-- Each active citizen owns one isolated practice fleet. No economic assets.
create table if not exists wz.mobility_sessions(
 nation_id text not null, city_id text not null, user_id text not null,
 revision integer not null default 0, last_request uuid,
 snapshot jsonb not null check(jsonb_typeof(snapshot)='object'),
 updated_at timestamptz not null default now(),
 primary key(nation_id,city_id,user_id),
 foreign key(nation_id,user_id) references wz.citizenships(nation_id,user_id),
 foreign key(nation_id,city_id) references wz.cities(nation_id,id)
);
revoke all on wz.mobility_sessions from public;
insert into wz.versions values(6) on conflict do nothing;
