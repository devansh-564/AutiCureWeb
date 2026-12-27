create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  scores jsonb not null,
  total int not null check (total between 0 and 30),
  level text not null,
  created_at timestamptz not null default now()
);
alter table public.assessments enable row level security;
grant select, insert on public.assessments to authenticated;
create policy "parent adds score" on public.assessments for insert to authenticated
  with check (public.is_parent(child_id));
create policy "family and team read score" on public.assessments for select to authenticated
  using (public.is_parent(child_id) or public.is_invited(child_id));
