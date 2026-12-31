-- Existing RLS policies follow the function by OID, including storage.objects.
alter function pjr_private.admin_mfa() rename to is_admin;
create or replace function pjr_private.is_admin() returns boolean
language sql stable security invoker set search_path = '' as $$
 select exists(select 1 from public.user_roles where user_id=auth.uid() and role='admin')
$$;
alter policy profiles_self_update on public.profiles to authenticated
 using (auth.uid()=id) with check (auth.uid()=id);
