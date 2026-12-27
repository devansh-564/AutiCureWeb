create table public.children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  birth_year int check (birth_year between 2000 and 2100),
  consent_at timestamptz not null default now()
);
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.children enable row level security;
alter table public.notes enable row level security;

grant select, insert, update, delete on public.children, public.notes to authenticated;

create policy "parent owns child" on public.children for all to authenticated
  using (parent_id = auth.uid()) with check (parent_id = auth.uid());

create policy "parent owns notes" on public.notes for all to authenticated
  using (exists (select 1 from public.children c where c.id = child_id and c.parent_id = auth.uid()))
  with check (author_id = auth.uid() and exists (select 1 from public.children c where c.id = child_id and c.parent_id = auth.uid()));
