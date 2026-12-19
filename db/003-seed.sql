-- 003. wz.brand is bound in the migration transaction, never interpolated from HTTP.
insert into wz.worlds values('worldzero',current_setting('wz.brand')::jsonb->>'world') on conflict(id) do nothing;
insert into wz.nations(id,world_id,name) values('aureon','worldzero',current_setting('wz.brand')::jsonb->>'nation') on conflict(id) do nothing;
insert into wz.cities values('aureon','aureon-city',current_setting('wz.brand')::jsonb->>'capital',true) on conflict do nothing;
insert into wz.currencies values
 ('global','worldzero',current_setting('wz.brand')::jsonb#>>'{tokens,global,ticker}','world'),
 ('aureon-unit','worldzero',current_setting('wz.brand')::jsonb#>>'{tokens,national,ticker}','nation'),
 ('legacy-cr','worldzero','CR','legacy') on conflict(id) do nothing;
insert into wz.nation_currencies values ('aureon','global'),('aureon','aureon-unit'),('aureon','legacy-cr') on conflict do nothing;
insert into wz.roles values ('world_owner',true),('world_admin',true),('founder',false),('national_admin',false),('political_officer',false),('citizen',false),('ai_agent',false) on conflict do nothing;
insert into wz.fee_policies(kind,version,bps) values
 ('eligible_revenue',1,1500),('citizen_trade',1,50),('international_market',1,100),('property',1,100),
 ('exchange',1,30),('service_export',1,500),('rights_transfer',1,500),('own_license',1,10000) on conflict do nothing;
insert into wz.game_sessions select 'aureon',id from public.genesis where id=1 on conflict do nothing;
insert into wz.users(id) select user_id from wz.legacy_profiles where nation_id='aureon' on conflict do nothing;
insert into wz.citizenships(nation_id,user_id) select nation_id,user_id from wz.legacy_profiles where nation_id='aureon' on conflict do nothing;
insert into wz.role_assignments(user_id,role_id,nation_id)
 select user_id,'citizen',nation_id from wz.legacy_profiles where nation_id='aureon' on conflict do nothing;
do $$ begin
 if not exists(select 1 from wz.game_sessions where nation_id='aureon' and legacy_id=1)
 or exists(select 1 from wz.currencies where (id='global' and ticker<>current_setting('wz.brand')::jsonb#>>'{tokens,global,ticker}') or (id='aureon-unit' and ticker<>current_setting('wz.brand')::jsonb#>>'{tokens,national,ticker}'))
 then raise exception 'Check legacy row and currency configuration'; end if;
end $$;
insert into wz.versions values(3) on conflict do nothing;