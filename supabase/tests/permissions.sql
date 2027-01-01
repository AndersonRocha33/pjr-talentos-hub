begin;
do $$ begin
 if not has_table_privilege('authenticated','public.user_roles','SELECT')
    or not has_column_privilege('authenticated','public.events','title','UPDATE')
    or not has_table_privilege('anon','public.posts','SELECT')
    or not has_table_privilege('service_role','public.user_roles','INSERT')
 then raise exception 'missing explicit API privileges'; end if;
end $$;
insert into auth.users(id,email) values ('11111111-1111-4111-8111-111111111111','admin@example.invalid'),('22222222-2222-4222-8222-222222222222','editor@example.invalid');
insert into public.user_roles(user_id,role) values ('11111111-1111-4111-8111-111111111111','admin'),('22222222-2222-4222-8222-222222222222','editor');
insert into public.posts(title,slug,content,published) values ('Test','pjr-test-draft','test',false),('Test','pjr-test-visible','test',true);
insert into storage.objects(bucket_id,name) values ('documents','pjr-test.pdf'),('media','pjr-test.png');
insert into public.enrollment_leads(contact_name,phone,segment) values ('Teste','11000000000','medio');
set local role anon;
set local request.jwt.claims = '{}';
do $$ begin
 if has_table_privilege(current_user,'public.enrollment_leads','SELECT,DELETE')
 or has_any_column_privilege(current_user,'public.enrollment_leads','INSERT,UPDATE')
 then raise exception 'public lead access'; end if;
end $$;
do $$
begin
 if (select count(*) from public.posts where slug in ('pjr-test-visible','pjr-test-draft')) <> 1 then raise exception 'visibility anon'; end if;
 if (select count(*) from storage.objects where name in ('pjr-test.pdf','pjr-test.png')) <> 0 then raise exception 'storage visibility';end if;
 begin
 insert into storage.objects(bucket_id,name) values ('media','pjr-direct.png');
 raise exception 'direct upload';
 exception when insufficient_privilege then null;
 end;
 if has_table_privilege(current_user,'public.user_roles','INSERT') then raise exception 'role grant'; end if;
 begin
 insert into public.events(title) values ('forbidden');
 raise exception 'unexpected write anon';
 exception when insufficient_privilege then null;
 end;
end $$;
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"22222222-2222-4222-8222-222222222222","aal":"aal2"}';
do $$ begin
 if exists (select from public.enrollment_leads) then raise exception 'lead disclosure'; end if;
 update public.enrollment_leads set status='contato';
 if found then raise exception 'lead update'; end if;
 delete from public.enrollment_leads;
 if found then raise exception 'lead delete'; end if;
 begin
  insert into public.enrollment_leads(contact_name,phone,segment) values ('Teste','11000000001','medio');
  raise exception 'lead insert';
 exception when insufficient_privilege then null;
 end;
end $$;
do $$
begin
 if (select count(*) from public.posts where slug in ('pjr-test-visible','pjr-test-draft')) <> 1 then raise exception 'visibility editor'; end if;
 if (select count(*) from storage.objects where name in ('pjr-test.pdf','pjr-test.png')) <> 0 then raise exception 'storage visibility';end if;
 begin
 insert into storage.objects(bucket_id,name) values ('media','pjr-direct.png');
 raise exception 'direct upload';
 exception when insufficient_privilege then null;
 end;
 if has_table_privilege(current_user,'public.user_roles','INSERT') then raise exception 'role grant'; end if;
 begin
 insert into public.events(title) values ('forbidden');
 raise exception 'unexpected write editor';
 exception when insufficient_privilege then null;
 end;
end $$;
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"33333333-3333-4333-8333-333333333333","aal":"aal1"}';
do $$
begin
 if (select count(*) from public.posts where slug in ('pjr-test-visible','pjr-test-draft')) <> 1 then raise exception 'visibility no role'; end if;
 if (select count(*) from storage.objects where name in ('pjr-test.pdf','pjr-test.png')) <> 0 then raise exception 'storage visibility';end if;
 begin
 insert into storage.objects(bucket_id,name) values ('media','pjr-direct.png');
 raise exception 'direct upload';
 exception when insufficient_privilege then null;
 end;
 if has_table_privilege(current_user,'public.user_roles','INSERT') then raise exception 'role grant'; end if;
 begin
 insert into public.events(title) values ('forbidden');
 raise exception 'unexpected write no role';
 exception when insufficient_privilege then null;
 end;
end $$;
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111","aal":"aal1"}';
do $$ begin
 insert into public.enrollment_leads(contact_name,phone,segment) values ('Teste','11000000001','medio');
 update public.enrollment_leads set status='contato' where phone='11000000001';
 if not found then raise exception 'admin lead update'; end if;
 delete from public.enrollment_leads where phone='11000000001';
 if not found then raise exception 'admin lead delete'; end if;
end $$;
do $$
begin
 if (select count(*) from public.posts where slug in ('pjr-test-visible','pjr-test-draft')) <> 2 then raise exception 'visibility admin with password'; end if;
 if (select count(*) from storage.objects where name in ('pjr-test.pdf','pjr-test.png')) <> 2 then raise exception 'storage visibility';end if;
 begin
 insert into storage.objects(bucket_id,name) values ('media','pjr-direct.png');
 raise exception 'direct upload';
 exception when insufficient_privilege then null;
 end;
 if has_table_privilege(current_user,'public.user_roles','INSERT') then raise exception 'role grant'; end if;
 update public.posts set published=true where slug='pjr-test-draft';
 if not found then raise exception 'publish'; end if;
 insert into public.events(title) values ('pjr-test-event');
 delete from public.events where title='pjr-test-event';
 if not found then raise exception 'delete'; end if;
end $$;
reset role;
do $$ begin
 if not exists(select 1 from pjr_private.audit where actor='11111111-1111-4111-8111-111111111111' and operation='UPDATE_PUBLISH') then raise exception 'audit'; end if;
end $$;
do $$ begin
 if (select count(*) from pjr_private.audit where resource='enrollment_leads' and actor='11111111-1111-4111-8111-111111111111') <> 3 then raise exception 'lead audit'; end if;
end $$;
rollback;
