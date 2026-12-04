create table if not exists profiles (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table profiles enable row level security;
create policy "own profile" on profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists push_subs (
  endpoint text primary key,
  user_id uuid references auth.users on delete cascade,
  sub jsonb not null,
  time text not null,
  tz_offset int not null,
  last_sent text
);
alter table push_subs enable row level security;
create policy "own subs" on push_subs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
