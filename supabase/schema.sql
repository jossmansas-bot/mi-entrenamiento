-- Ejecuta este SQL en Supabase > SQL Editor.
create table if not exists public.training_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  training_date date not null,
  day_key text not null,
  exercise_name text not null,
  sets jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists training_sessions_user_date_idx on public.training_sessions(user_id, training_date desc);
alter table public.training_sessions enable row level security;
drop policy if exists "Users manage own sessions" on public.training_sessions;
create policy "Users manage own sessions" on public.training_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
