-- Explicit grants for projects created without default Data API privileges.
-- Row visibility and writes remain subject to the existing RLS policies.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.posts, public.events to anon, authenticated;
grant select on public.profiles, public.user_roles to authenticated;
grant update(display_name) on public.profiles to authenticated;
grant insert, delete on public.posts, public.events to authenticated;
grant update(title, description, event_date, category, image, featured)
  on public.events to authenticated;
grant select, insert, update, delete on public.profiles, public.user_roles,
  public.posts, public.events to service_role;
