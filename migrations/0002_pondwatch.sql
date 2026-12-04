create table if not exists sites (
  id text primary key,
  user_id text not null,
  name text not null,
  unit text not null default 'mg/L',
  moderate double precision,
  critical double precision,
  quality_critical double precision default 30,
  created_at timestamptz not null default now()
);

create index if not exists sites_user_id_idx on sites (user_id);
create unique index if not exists sites_user_name_uidx on sites (user_id, lower(name));

create table if not exists readings (
  id text primary key,
  user_id text not null,
  site_id text not null references sites (id) on delete cascade,
  date date not null,
  clarity double precision not null,
  unit text not null,
  level double precision not null,
  ts timestamptz not null default now()
);

create index if not exists readings_user_id_idx on readings (user_id);
create index if not exists readings_site_ts_idx on readings (site_id, ts desc);
