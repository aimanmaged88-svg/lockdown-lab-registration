-- ll-license v4: one row per (key, device) so a multi-copy order opens on several devices.
-- Run BEFORE deploying index.ts v4.
alter table ll_licenses drop constraint if exists ll_licenses_pkey;
alter table ll_licenses add primary key (license_key, device_id);
