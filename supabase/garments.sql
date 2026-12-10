-- Style Builder Pro: the garment library.
-- Run once in the Supabase SQL editor, after schema.sql.
--
-- Rows are of two kinds:
--   * a person's own photo (source 'mine', user_id set). Private unless they offer it to the
--     shared library, which sets status 'pending' until a reviewer approves it.
--   * a catalogue photo (source 'feed' or 'free', user_id null) added by a reviewer, only with a
--     licence that allows use in the app, its source address and any credit the licence asks for.
-- Nobody but a reviewer (the service role, from the dashboard) can approve a photo.

create table if not exists public.garments (
  id text primary key,
  user_id uuid references auth.users on delete cascade default auth.uid(),
  name text not null,
  slot text,
  item_id text,
  colour_name text,
  colour_hex text,
  photo_path text,               -- the file in the private 'garments' bucket, for own photos
  public_url text,               -- set by a reviewer when approved: the copy in the public 'library' bucket
  source text not null check (source in ('mine', 'feed', 'free')),
  license text not null check (license in ('Own photo', 'Public domain', 'CC0 1.0', 'CC BY 4.0', 'CC BY-SA 4.0', 'Retailer feed')),
  credit text,
  source_url text,
  garment_only boolean not null default false,  -- false if any part of a person shows; those are never shared
  status text not null default 'private' check (status in ('private', 'pending', 'approved', 'rejected')),
  added_at timestamptz not null default now(),
  check ((source = 'mine') = (user_id is not null)),
  check (source = 'mine' or source_url is not null),
  check (license not in ('CC BY 4.0', 'CC BY-SA 4.0', 'Retailer feed') or credit is not null),
  check (status in ('private', 'rejected') or garment_only)
);

alter table public.garments enable row level security;

-- Anyone signed in sees approved photos; people see all of their own.
create policy "read approved or own" on public.garments for select to authenticated
  using (status = 'approved' or user_id = auth.uid());

-- People add only their own photos, private or offered for review.
create policy "add own" on public.garments for insert to authenticated
  with check (user_id = auth.uid() and source = 'mine' and license = 'Own photo' and status in ('private', 'pending') and public_url is null);

-- People can rename or offer/withdraw their own photos, never approve them.
create policy "change own" on public.garments for update to authenticated
  using (user_id = auth.uid() and status in ('private', 'pending'))
  with check (user_id = auth.uid() and status in ('private', 'pending') and public_url is null);

create policy "delete own" on public.garments for delete to authenticated using (user_id = auth.uid());

-- Storage: a private bucket for own photos (one folder per person) and a public one for approved photos.
insert into storage.buckets (id, name, public) values ('garments', 'garments', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('library', 'library', true) on conflict (id) do nothing;

create policy "own garment photos" on storage.objects for all to authenticated
  using (bucket_id = 'garments' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'garments' and (storage.foldername(name))[1] = auth.uid()::text);
-- The 'library' bucket gets no write policy: only a reviewer (service role) puts approved photos there.
