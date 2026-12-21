-- 0002_branding.sql (ADR-049): singleton platform branding row. Public
-- presentation (site name / logo / favicon / portal tagline) with optimistic
-- version; NULL optionals fall back to "UniGate" defaults on the client.
create table if not exists ug_branding(
  id uuid primary key,
  name varchar(80) not null,
  logo_url varchar(500),
  favicon_url varchar(500),
  tagline varchar(200),
  version bigint not null default 0
);
insert into ug_branding(id, name) values('00000000-0000-4000-8000-000000000001', 'UniGate')
on conflict (id) do nothing;
