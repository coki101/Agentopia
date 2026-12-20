create table if not exists wz.city_features(
 nation_id text not null, city_id text not null,
 kind text not null check(kind in ('districts','buildings','infrastructure','navigation')),
 id text not null check(id ~ '^[a-z][a-z0-9-]{0,63}$'),
 body jsonb not null,
 primary key(nation_id,city_id,kind,id),
 foreign key(nation_id,city_id) references wz.cities(nation_id,id),
 check(jsonb_typeof(body)='object' and body ?& array['id','cityId','nationId']
  and body->>'id'=id and body->>'nationId'=nation_id and body->>'cityId'=city_id)
);
revoke all on wz.city_features from public;
insert into wz.versions values(5) on conflict do nothing;
