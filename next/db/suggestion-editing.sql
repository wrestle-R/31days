alter table public.romcom_watchlist
  add column if not exists editor_hash text;
