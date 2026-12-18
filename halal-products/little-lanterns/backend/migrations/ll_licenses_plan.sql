-- Little Lanterns — pricing v2 (18 Dec 2026)
-- A key is either the A$9.99 Ramadan pass ('pass') or the A$4.99/yr
-- Keep Playing membership ('yearly'). A yearly key only activates on a
-- device that has held a pass, so it's looked up by device.
alter table ll_licenses add column if not exists plan text not null default 'pass';
alter table ll_licenses drop constraint if exists ll_licenses_plan_chk;
alter table ll_licenses add constraint ll_licenses_plan_chk check (plan in ('pass','yearly'));
create index if not exists ll_licenses_device_idx on ll_licenses (device_id);
