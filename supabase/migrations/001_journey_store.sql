-- Run this once in the Supabase SQL editor for your project.
-- Table: Dashboard → SQL Editor → paste & run

create table if not exists journey_store (
  key        text        primary key,
  value      jsonb       not null,
  updated_at timestamptz default now()
);

-- Row-level security: on, but allow all — the 6-char invite code
-- is the access-control mechanism for this app.
alter table journey_store enable row level security;

create policy "open_rw" on journey_store
  for all using (true) with check (true);
