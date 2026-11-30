-- Additive integration for the existing GOODSPOTLESS database.
-- Apply only to project hrypzfgvjlniuhnglmzm after reviewing the schema.
-- This is the canonical SQL for migration goodspotless_online_booking_bridge.
-- Existing enquiries, clients, properties, staff, visits and finance tables are unchanged.
create table public.online_booking_requests (
  id uuid primary key default gen_random_uuid(),
  request_key uuid not null unique,
  enquiry_id uuid not null unique references public.enquiries(id),
  customer_user_id uuid references auth.users(id) on delete set null,
  property_id uuid references public.cleaning_properties(id),
  first_visit_id uuid unique references public.cleaning_visits(id),
  duration_minutes integer not null check (duration_minutes between 180 and 480 and duration_minutes % 30 = 0),
  frequency text not null check (frequency in ('once','weekly','fortnightly','multiple')),
  extras text[] not null default '{}',
  bring_products boolean not null default false,
  access_preference text not null check (access_preference in ('someone','keys','concierge','lockbox')),
  requested_date date not null,
  arrival_window text not null check (arrival_window in ('flexible','morning','afternoon')),
  quote_total_pence integer not null check (quote_total_pence >= 0),
  quote_version text not null,
  status text not null default 'requested' check (status in ('requested','confirmed','cancelled')),
  payment_setup_status text not null default 'not_started' check (payment_setup_status in ('not_started','pending','ready','failed')),
  stripe_customer_id text,
  stripe_setup_intent_id text unique,
  terms_version text,
  terms_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'confirmed' or (property_id is not null and first_visit_id is not null))
);
alter table public.online_booking_requests enable row level security;
revoke all on public.online_booking_requests from public, anon, authenticated;
grant select on public.online_booking_requests to authenticated;
grant select, insert, update, delete on public.online_booking_requests to service_role;
create policy "goodspotless admins read online booking requests"
  on public.online_booking_requests for select to authenticated
  using ((select private.has_role('admin'::app_role)));
-- No anonymous or customer direct access. The future server validates ownership,
-- pricing, consent, availability, and Stripe webhook events before writes.
create index online_booking_requests_customer_idx on public.online_booking_requests(customer_user_id);
create index online_booking_requests_property_idx on public.online_booking_requests(property_id);
