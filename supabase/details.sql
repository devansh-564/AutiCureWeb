create table public.child_details (
  child_id uuid primary key references public.children(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.child_details enable row level security;
grant select, insert, update on public.child_details to authenticated;
create policy "parent owns details" on public.child_details for all to authenticated
  using (public.is_parent(child_id)) with check (public.is_parent(child_id));
-- family history is sensitive: therapists only, not school or caregiver
create policy "therapist reads details" on public.child_details for select to authenticated
  using (exists (select 1 from public.child_access a where a.child_id = child_details.child_id
    and a.role = 'therapist' and a.email = lower(auth.jwt() ->> 'email')));
