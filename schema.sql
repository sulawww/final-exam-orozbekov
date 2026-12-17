-- schema.sql - run this once in Supabase: SQL Editor > New query > paste > Run

create table if not exists public.tickets (
  id         bigint generated always as identity primary key,
  name       text not null check (char_length(trim(name)) between 2 and 40),
  service    text not null,
  status     text not null default 'Waiting' check (status in ('Waiting', 'Served', 'Cancelled')),
  number     integer not null unique check (number > 0),
  created_at timestamptz not null default now()
);

-- Row Level Security stays ON. Visitors use the public "anon" key, so they get only these rights:
alter table public.tickets enable row level security;

create policy "read tickets" on public.tickets
  for select to anon, authenticated using (true);

create policy "take a ticket" on public.tickets
  for insert to anon, authenticated with check (status = 'Waiting');

create policy "serve or cancel a waiting ticket" on public.tickets
  for update to anon, authenticated
  using (status = 'Waiting') with check (status in ('Served', 'Cancelled'));

grant usage on schema public to anon, authenticated;
grant select, insert on public.tickets to anon, authenticated;
grant update (status) on public.tickets to anon, authenticated; -- only the status column can change
