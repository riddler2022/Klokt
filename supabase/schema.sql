create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (
    email = lower(email)
    and char_length(email) <= 254
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  ),
  locale text not null default 'sv' check (locale in ('sv', 'en')),
  consent boolean not null check (consent = true),
  unsubscribed boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.paywall_events (
  id bigint generated always as identity primary key,
  token uuid not null references public.waitlist (id) on delete cascade,
  event text not null check (event in ('shown', 'accepted', 'abandoned')),
  locale text check (locale in ('sv', 'en')),
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;
alter table public.paywall_events enable row level security;

create policy "anon can join the waitlist"
  on public.waitlist
  for insert to anon
  with check (true);

create policy "anon can record paywall events"
  on public.paywall_events
  for insert to anon
  with check (true);

grant insert on public.waitlist to anon;
grant insert on public.paywall_events to anon;
grant usage on sequence public.paywall_events_id_seq to anon;
grant select, update on public.waitlist to service_role;

create or replace function public.gate_progress()
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'signups', (select count(*) from public.waitlist),
    'gate', 500
  );
$$;

grant execute on function public.gate_progress() to anon;

alter table public.waitlist add column if not exists unsubscribed boolean not null default false;
