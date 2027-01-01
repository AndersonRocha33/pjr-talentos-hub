-- Contatos recebidos pela secretaria. Sem gravação pelo site público.
create table public.enrollment_leads (
  id uuid primary key default gen_random_uuid(),
  contact_name text not null check (length(btrim(contact_name)) between 2 and 100),
  phone text not null check (phone ~ '^[1-9][0-9]{9,10}$'),
  segment text not null check (segment in ('infantil','fundamental','medio')),
  status text not null default 'novo' check (status in ('novo','contato','visita','matriculado','encerrado')),
  follow_up date,
  notes text not null default '' check (length(notes) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status not in ('matriculado','encerrado') or follow_up is null)
);
create unique index enrollment_active_contact on public.enrollment_leads(phone, segment)
  where status not in ('matriculado','encerrado');
alter table public.enrollment_leads enable row level security;
revoke all on public.enrollment_leads from public, anon, authenticated;
grant select, delete on public.enrollment_leads to authenticated;
grant insert(contact_name,phone,segment,status,follow_up,notes),
  update(contact_name,phone,segment,status,follow_up,notes)
  on public.enrollment_leads to authenticated;
create policy leads_admin on public.enrollment_leads for all to authenticated
  using ((select pjr_private.is_admin())) with check ((select pjr_private.is_admin()));
create function pjr_private.touch_lead() returns trigger language plpgsql set search_path='' as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end $$;
revoke all on function pjr_private.touch_lead() from public, anon, authenticated;
create trigger touch_lead before update on public.enrollment_leads
  for each row execute function pjr_private.touch_lead();
create trigger audit_leads after insert or update or delete on public.enrollment_leads
  for each row execute function pjr_private.record_change();
