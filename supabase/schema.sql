-- ─────────────────────────────────────────────────────────────
-- LeadLine — Supabase schema
-- Run this in the Supabase SQL editor of a fresh project.
-- ─────────────────────────────────────────────────────────────

create extension if not exists "pgcrypto";

-- ── Core tables ──────────────────────────────────────────────

create table if not exists public.leads (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  name             text not null,
  phone            text not null,
  email            text,
  source           text not null check (source in ('Meta Ads', 'Website', 'Google LSA', 'Referral')),
  service          text not null,
  message          text,
  score            int check (score between 0 and 100),
  intent           text check (intent in ('hot', 'warm', 'cold')),
  score_reason     text,
  status           text not null default 'new'
                   check (status in ('new', 'qualified', 'contacted', 'booked', 'lost')),
  value_estimate   numeric(10,2) default 0,
  response_seconds int
);

create table if not exists public.lead_events (
  id         uuid primary key default gen_random_uuid(),
  lead_id    uuid not null references public.leads(id) on delete cascade,
  created_at timestamptz not null default now(),
  type       text not null check (type in ('inbound', 'sms_out', 'sms_in', 'call', 'status', 'system')),
  body       text not null
);

create index if not exists leads_status_idx on public.leads (status);
create index if not exists leads_created_idx on public.leads (created_at desc);
create index if not exists lead_events_lead_idx on public.lead_events (lead_id, created_at desc);

-- ── Row Level Security ───────────────────────────────────────
-- Dashboard users must be authenticated. n8n writes with the
-- service_role key, which bypasses RLS by design.

alter table public.leads enable row level security;
alter table public.lead_events enable row level security;

create policy "Authenticated users can read leads"
  on public.leads for select
  to authenticated
  using (true);

create policy "Authenticated users can update lead status"
  on public.leads for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can read events"
  on public.lead_events for select
  to authenticated
  using (true);

create policy "Authenticated users can insert events"
  on public.lead_events for insert
  to authenticated
  with check (true);

-- For a quick demo without auth, you can TEMPORARILY grant the
-- anon role read access instead (do not ship this to production):
-- create policy "Anon demo read leads"  on public.leads       for select to anon using (true);
-- create policy "Anon demo read events" on public.lead_events for select to anon using (true);

-- ── Realtime ─────────────────────────────────────────────────

alter publication supabase_realtime add table public.leads;
alter publication supabase_realtime add table public.lead_events;

-- ── Seed one example row (optional sanity check) ─────────────

insert into public.leads (name, phone, email, source, service, message, score, intent, score_reason, status, value_estimate, response_seconds)
values ('Test Lead', '+15875550100', 'test@example.com', 'Website', 'Furnace repair',
        'No heat since this morning.', 91, 'hot',
        'Urgent breakdown language, same-day intent.', 'new', 480, 42);
