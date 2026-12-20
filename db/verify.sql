select
 (select count(*) from wz.residents where nation_id='aureon') as agents,
 (select count(*) from wz.legacy_profiles where nation_id='aureon') as profiles,
 (select count(*) from wz.citizenships where nation_id='aureon') as citizenships,
 (select sum((profile->>'credits')::bigint) from wz.legacy_profiles where nation_id='aureon') as user_cr,
 (select sum((data->>'credits')::bigint) from wz.residents where nation_id='aureon') as agent_cr,
 (select count(*) from wz.fee_policies where active) as fees_active,
 (select count(*) from wz.currencies) as currencies,
 (select count(*) from wz.accounts where nation_id='aureon') as new_accounts,
 coalesce((select jsonb_agg(data order by legacy_index) from wz.residents where nation_id='aureon'),'[]'::jsonb)=state->'agents' as same_agents,
 coalesce((select jsonb_object_agg(user_id,profile) from wz.legacy_profiles where nation_id='aureon'),'{}'::jsonb)=state->'users' as same_users,
 jsonb_array_length(state->'tasks') as tasks,
 jsonb_array_length(state->'events') as events
 from genesis where id=1;