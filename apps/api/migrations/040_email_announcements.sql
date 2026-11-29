-- One-off announcement emails sent from /admin/correos. One row per user and
-- campaign, so pressing "Enviar" again only reaches people who signed up since.
create table if not exists email_announcements_sent (
  user_id uuid not null references users(id) on delete cascade,
  campaign text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, campaign)
);
