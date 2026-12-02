create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null,
  avatar_url text,
  created_at timestamptz default now(),
  theme_mode text default 'system' check (theme_mode in ('light','dark','system')),
  accent text default 'blue',
  density text default 'comfortable' check (density in ('compact','comfortable')),
  radius smallint default 12,
  currency text default 'VND' check (currency in ('VND','USD')),
  daily_reminder_enabled boolean default false,
  daily_reminder_time time default '21:00'
);
alter table profiles enable row level security;
create policy "own profile" on profiles for all using (id = auth.uid()) with check (id = auth.uid());

create function handle_new_user() returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email,'@',1)));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();
