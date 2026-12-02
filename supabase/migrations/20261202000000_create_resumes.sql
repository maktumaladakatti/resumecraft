-- ResumeCraft: single `resumes` table with JSONB content and owner RLS.
-- Apply with the Supabase CLI (`supabase db push`) or paste into the SQL editor.
-- See DEPLOYMENT.md for the full setup.

create table if not exists public.resumes (
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null default 'Untitled resume' check (length(btrim(title)) > 0),
  template text not null default 'classic' check (template in ('classic', 'modern')),
  content jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists resumes_owner_updated_idx
  on public.resumes (owner_id, updated_at desc);

-- Keep updated_at fresh on every update.
create or replace function public.touch_resumes_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists resumes_touch_updated_at on public.resumes;
create trigger resumes_touch_updated_at
  before update on public.resumes
  for each row execute function public.touch_resumes_updated_at();

alter table public.resumes enable row level security;

-- The authenticated role gets data privileges; RLS below restricts rows to the owner.
grant select, insert, update, delete on public.resumes to authenticated;
revoke all on public.resumes from anon;

drop policy if exists "Owners can read their resumes" on public.resumes;
create policy "Owners can read their resumes"
  on public.resumes for select
  to authenticated
  using (owner_id = auth.uid());

drop policy if exists "Owners can create their resumes" on public.resumes;
create policy "Owners can create their resumes"
  on public.resumes for insert
  to authenticated
  with check (owner_id = auth.uid());

drop policy if exists "Owners can update their resumes" on public.resumes;
create policy "Owners can update their resumes"
  on public.resumes for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "Owners can delete their resumes" on public.resumes;
create policy "Owners can delete their resumes"
  on public.resumes for delete
  to authenticated
  using (owner_id = auth.uid());
