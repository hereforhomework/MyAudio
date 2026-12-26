-- Run once in Supabase: SQL Editor > New query > paste all of this > Run.
-- Running it again is safe. Only the account "owner@myaudio.local" can read or change anything.

create or replace function public.is_owner() returns boolean
language sql stable set search_path = ''
as $$ select coalesce((select auth.jwt()) ->> 'email' = 'owner@myaudio.local', false) $$;

-- The list of audio.
create table if not exists public.tracks (
  id text primary key,
  title text not null,
  artist text not null default '',
  description text not null default '',
  tags text[] not null default '{}',
  file text not null unique,
  added timestamptz not null default now(),
  size bigint not null default 0
);
alter table public.tracks enable row level security;
revoke all on public.tracks from anon;
grant select, insert, update, delete on public.tracks to authenticated;
drop policy if exists "owner only" on public.tracks;
create policy "owner only" on public.tracks for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

-- The audio files, in a private bucket. 52428800 bytes is 50 MB, the free plan's limit per file.
insert into storage.buckets (id, name, public, file_size_limit)
values ('audio', 'audio', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;
drop policy if exists "myaudio owner only" on storage.objects;
create policy "myaudio owner only" on storage.objects for all to authenticated
  using (bucket_id = 'audio' and (select public.is_owner()))
  with check (bucket_id = 'audio' and (select public.is_owner()));
