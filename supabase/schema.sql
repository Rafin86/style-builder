-- Style Builder Pro: one saved copy of each person's progress.
-- Run once in the Supabase dashboard: SQL Editor > New query > paste > Run.

create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  snapshot jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

-- Each person can read and write only their own row.
create policy "read own progress" on public.progress
  for select using (auth.uid() = user_id);
create policy "insert own progress" on public.progress
  for insert with check (auth.uid() = user_id);
create policy "update own progress" on public.progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
