-- 0003_site.sql (ADR-050): official site & help center.
-- ug_branding: the "show project introduction" switch (on by default) and the
-- public origin used to build outward links (registration link, pairing link,
-- recovery entry). ug_event: opt-in public listing flag — not a capability,
-- it only decides whether the site home page lists the event.
alter table ug_branding add column if not exists site_enabled boolean not null default true;
alter table ug_branding add column if not exists public_url varchar(200);
alter table ug_event add column if not exists publicly_listed boolean not null default false;
