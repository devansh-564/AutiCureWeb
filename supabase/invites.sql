create table public.child_access (
  child_id uuid not null references public.children(id) on delete cascade,
  email text not null check (email = lower(email)),
  role text not null check (role in ('therapist','school','caregiver')),
  primary key (child_id, email)
);
alter table public.child_access enable row level security;
grant select, insert, delete on public.child_access to authenticated;

-- security definer avoids policies calling each other in a loop
create function public.is_parent(c uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.children where id = c and parent_id = auth.uid()) $$;

create function public.is_invited(c uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.child_access where child_id = c and email = lower(auth.jwt() ->> 'email')) $$;

create policy "parent manages access" on public.child_access for all to authenticated
  using (public.is_parent(child_id)) with check (public.is_parent(child_id));
create policy "see own invite" on public.child_access for select to authenticated
  using (email = lower(auth.jwt() ->> 'email'));
create policy "invited sees child" on public.children for select to authenticated
  using (public.is_invited(id));
create policy "invited reads notes" on public.notes for select to authenticated
  using (public.is_invited(child_id));
create policy "invited adds notes" on public.notes for insert to authenticated
  with check (author_id = auth.uid() and public.is_invited(child_id));
