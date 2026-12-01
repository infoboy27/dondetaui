-- "Pide tu informe de muestra" form on /para-tiendas. One row per request;
-- the owner follows up from /admin/solicitudes.
create table if not exists store_leads (
  id uuid primary key default gen_random_uuid(),
  store_name text not null,
  contact_name text not null,
  email text not null,
  whatsapp text,
  website text,
  message text,
  status text not null default 'new' check (status in ('new', 'contacted', 'report_sent', 'customer', 'discarded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists store_leads_created_at_idx on store_leads (created_at desc);
