-- Little Lanterns — license binding (strict 1 device per key)
-- One row per Gumroad license key, bound to the first device that claims it.
create table if not exists ll_licenses (
  license_key text primary key,
  device_id   text not null,
  buyer_email text,
  claimed_at  timestamptz not null default now(),
  last_seen   timestamptz not null default now(),
  resets      int not null default 0
);

-- service-role (edge function) only; no public policies
alter table ll_licenses enable row level security;
