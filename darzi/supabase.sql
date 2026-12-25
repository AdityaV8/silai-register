-- Run once in Supabase: SQL Editor > New query > paste > Run.
create table public.records (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null
);
alter table public.records enable row level security;
grant select, insert, update, delete on public.records to authenticated;
create policy "own records" on public.records for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Private bucket for voice notes and photos. Each user sees only her own folder.
insert into storage.buckets (id, name, public) values ('files', 'files', false);
create policy "own files" on storage.objects for all to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'files' and (storage.foldername(name))[1] = auth.uid()::text);
