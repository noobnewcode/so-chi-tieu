-- Chạy sau 001_auth.sql. Mọi bảng đều bật RLS: mỗi người chỉ thấy dữ liệu của mình.
create table categories (id uuid primary key, user_id uuid not null references profiles on delete cascade,
  name text not null, type text not null check (type in ('income','expense')), icon text not null default 'tag', color text, is_default boolean default false);
create table transactions (id uuid primary key, user_id uuid not null references profiles on delete cascade,
  type text not null check (type in ('income','expense')), amount bigint not null check (amount > 0), occurred_at timestamptz not null,
  category_id uuid references categories on delete set null, source text not null default 'cash' check (source in ('cash','bank','ewallet')),
  note text, created_at timestamptz default now());
create index on transactions (user_id, occurred_at desc);
create table saving_goals (id uuid primary key, user_id uuid not null references profiles on delete cascade,
  name text not null, target_amount bigint not null check (target_amount > 0), current_amount bigint not null default 0 check (current_amount >= 0),
  deadline date, completed_at timestamptz);
create table goal_entries (id uuid primary key, user_id uuid not null references profiles on delete cascade,
  goal_id uuid not null references saving_goals on delete cascade, amount bigint not null, created_at timestamptz default now());
create table budgets (id uuid primary key, user_id uuid not null references profiles on delete cascade,
  category_id uuid references categories on delete cascade, limit_amount bigint not null check (limit_amount > 0));
create table income_targets (id uuid primary key, user_id uuid not null references profiles on delete cascade,
  period text not null check (period in ('month','year')), target_amount bigint not null check (target_amount > 0), unique (user_id, period));
create table recurring_bills (id uuid primary key, user_id uuid not null references profiles on delete cascade,
  name text not null, amount bigint, due_day smallint not null check (due_day between 1 and 31), remind_days_before smallint not null default 3);
create table notifications (id uuid primary key, user_id uuid not null references profiles on delete cascade,
  kind text not null check (kind in ('daily_reminder','bill_due','budget_80','budget_100','goal_done')),
  title text not null, body text, dedupe_key text, is_read boolean default false, created_at timestamptz default now(), unique (user_id, dedupe_key));

do $$ declare t text; begin
  foreach t in array array['categories','transactions','saving_goals','goal_entries','budgets','income_targets','recurring_bills','notifications'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "own rows" on %I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;
