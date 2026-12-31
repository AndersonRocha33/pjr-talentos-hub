-- Preserve existing public reads. Only trusted operators assign roles.
alter function public.handle_new_user() set search_path = '';
alter function public.has_role(uuid, public.app_role) set search_path = '';
revoke insert, update, delete, truncate on public.user_roles from public, anon, authenticated;
revoke truncate on public.posts,public.events,public.profiles from public,anon,authenticated;

create schema if not exists pjr_private;
revoke all on schema pjr_private from public,anon,authenticated;
grant usage on schema pjr_private to authenticated;
create function pjr_private.admin_mfa() returns boolean
language sql stable security invoker set search_path = '' as $$
 select coalesce(auth.jwt()->>'aal' = 'aal2',false)
 and exists(select 1 from public.user_roles where user_id=auth.uid() and role='admin')
$$;
revoke all on function pjr_private.admin_mfa() from public,anon;
grant execute on function pjr_private.admin_mfa() to authenticated;

alter policy posts_admin_select on public.posts using ((select pjr_private.admin_mfa()));
alter policy posts_admin_insert on public.posts with check ((select pjr_private.admin_mfa()) and (author_id is null or author_id=auth.uid()));
alter policy posts_admin_update on public.posts using ((select pjr_private.admin_mfa())) with check ((select pjr_private.admin_mfa()));
alter policy posts_admin_delete on public.posts using ((select pjr_private.admin_mfa()));
alter policy events_admin_insert on public.events with check ((select pjr_private.admin_mfa()));
alter policy events_admin_update on public.events using ((select pjr_private.admin_mfa())) with check ((select pjr_private.admin_mfa()));
alter policy events_admin_delete on public.events using ((select pjr_private.admin_mfa()));
revoke update on public.posts from public,anon,authenticated;
grant update(title,slug,excerpt,content,cover_image,published,featured) on public.posts to authenticated;
alter policy profiles_self_update on public.profiles to authenticated
 using (auth.uid()=id and auth.jwt()->>'aal'='aal2')
 with check (auth.uid()=id and auth.jwt()->>'aal'='aal2');

-- Only server uploads. Public URLs for existing media remain usable.
update storage.buckets set file_size_limit=5242880, allowed_mime_types=array['image/jpeg','image/png','image/webp'] where id='media';
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('documents','documents',false,10485760,array['application/pdf']);
alter policy media_public_read_objects on storage.objects to authenticated
 using (bucket_id in ('media','documents') and (select pjr_private.admin_mfa()));
alter policy media_admin_insert on storage.objects to authenticated with check (false);
alter policy media_admin_update on storage.objects to authenticated using (false) with check (false);
alter policy media_admin_delete on storage.objects to authenticated using (bucket_id='media' and (select pjr_private.admin_mfa()));

create table pjr_private.audit (
 id bigint generated always as identity primary key, occurred_at timestamptz not null default clock_timestamp(),
 actor uuid, operation text not null, resource text not null, record_id uuid not null
);
alter table pjr_private.audit enable row level security;
revoke all on pjr_private.audit from public,anon,authenticated;
create function pjr_private.record_change() returns trigger language plpgsql security definer set search_path='' as $$
declare action text := tg_op;
begin
 if tg_table_name='posts' and tg_op <> 'DELETE' then
  if new.published then
   if tg_op='INSERT' or not old.published then action:=tg_op||'_PUBLISH'; end if;
  end if;
 end if;
 insert into pjr_private.audit(actor,operation,resource,record_id)
 values(auth.uid(),action,tg_table_name,case when tg_op='DELETE' then old.id else new.id end);
 return null;
end $$;
revoke all on function pjr_private.record_change() from public,anon,authenticated;
create trigger audit_posts after insert or update or delete on public.posts for each row execute function pjr_private.record_change();
create trigger audit_events after insert or update or delete on public.events for each row execute function pjr_private.record_change();
create trigger audit_user_roles after insert or update or delete on public.user_roles for each row execute function pjr_private.record_change();
