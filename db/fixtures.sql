-- Execute only in an isolated transaction. Both nations and all balances are fixtures.
insert into wz.nations(id,world_id,name) values('test-a','worldzero','Test A'),('test-b','worldzero','Test B');
insert into wz.nation_currencies values ('test-a','global'),('test-b','global'),('test-a','aureon-unit');
insert into wz.users(id) values ('alice'),('bob');
insert into wz.citizenships(nation_id,user_id) values ('test-a','alice'),('test-a','bob'),('test-b','bob');
insert into wz.accounts(id,nation_id,currency_id,kind,owner_id,balance) values
 ('00000000-0000-4000-8000-000000000001','test-a','global','citizen','alice',100),
 ('00000000-0000-4000-8000-000000000002','test-a','global','citizen','bob',0),
 ('00000000-0000-4000-8000-000000000003','test-b','global','citizen','bob',0),
 ('00000000-0000-4000-8000-000000000004','test-a','aureon-unit','citizen','bob',0);
do $$
declare a uuid:='00000000-0000-4000-8000-000000000001'; b uuid:='00000000-0000-4000-8000-000000000002'; rid uuid:=gen_random_uuid(); tx uuid;
begin
 tx:=wz.post('test-a','alice',rid,a,b,40);
 if wz.post('test-a','alice',rid,a,b,40)<>tx or (select balance from wz.accounts where id=a)<>60 then raise exception 'retry'; end if;
 begin perform wz.post('test-a','alice',rid,a,b,39); raise exception 'payload'; exception when unique_violation then null; end;
 begin perform wz.post('test-a','alice',gen_random_uuid(),a,b,61); raise exception 'budget'; exception when check_violation then null; end;
 begin perform wz.post('test-a','alice',gen_random_uuid(),a,'00000000-0000-4000-8000-000000000003',1); raise exception 'nation'; exception when insufficient_privilege then null; end;
 begin perform wz.post('test-a','alice',gen_random_uuid(),a,'00000000-0000-4000-8000-000000000004',1); raise exception 'currency'; exception when insufficient_privilege then null; end;
 begin perform wz.post('test-a','bob',gen_random_uuid(),a,b,1); raise exception 'actor'; exception when insufficient_privilege then null; end;
 perform wz.post('test-a','bob',gen_random_uuid(),b,a,40,tx);
 if (select balance from wz.accounts where id=a)<>100 or (select balance from wz.accounts where id=b)<>0 then raise exception 'reversal'; end if;
 begin insert into wz.role_assignments(user_id,role_id,nation_id) values('alice','world_admin','test-a'); raise exception 'role'; exception when foreign_key_violation then null; end;
 begin insert into wz.role_assignments(user_id,role_id,nation_id) values('alice','national_admin','test-b'); raise exception 'membership'; exception when foreign_key_violation then null; end;
end $$;
set constraints all immediate;
select count(*) as postings,sum(delta) as net,currency_id from wz.ledger_entries group by currency_id;
do $$
begin
 begin
  insert into wz.ledger_transactions(nation_id,currency_id,actor,request_id,source_id,dest_id,amount)
  values ('test-a','global','alice',gen_random_uuid(),'00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002',7);
  raise exception 'Missing journal accepted';
 exception when check_violation then null;
 end;
 begin
  update wz.ledger_entries set delta=delta where nation_id='test-a';
  raise exception 'Mutable journal';
 exception when check_violation then null;
 end;
end $$;