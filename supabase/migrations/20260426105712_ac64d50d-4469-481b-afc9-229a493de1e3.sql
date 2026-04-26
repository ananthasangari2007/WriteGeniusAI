
-- Profiles table
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  email text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "Users view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email,'@',1)), new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- History table
create table public.history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  text_content text not null,
  grammar_errors int not null default 0,
  grammar_details jsonb not null default '[]'::jsonb,
  plagiarism numeric not null default 0,
  readability numeric not null default 0,
  tone text not null default 'Neutral',
  keywords jsonb not null default '[]'::jsonb,
  word_count int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.history enable row level security;

create policy "Users view own history" on public.history for select using (auth.uid() = user_id);
create policy "Users insert own history" on public.history for insert with check (auth.uid() = user_id);
create policy "Users delete own history" on public.history for delete using (auth.uid() = user_id);

create index history_user_created_idx on public.history (user_id, created_at desc);
