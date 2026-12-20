-- Longitude east, latitude north, degrees on fictional equirectangular map.
create table if not exists wz.territories(
 nation_id text primary key references wz.nations(id),
 longitude numeric(8,4) not null check(longitude between -180 and 180),
 latitude numeric(7,4) not null check(latitude between -90 and 90),
 boundary jsonb not null check(jsonb_typeof(boundary)='array' and jsonb_array_length(boundary) between 3 and 512),
 flag text not null check(flag ~ '^/[a-zA-Z0-9_-]+[.](svg|webp)$')
);
insert into wz.territories values ('aureon',7,9,'[[-6,10],[-2,17],[5,18],[10,15],[16,16],[21,10],[17,7],[13,7],[10,1],[4,3],[0,6],[-4,5]]','/flag.svg') on conflict(nation_id) do nothing;
insert into wz.versions values(4) on conflict do nothing;
