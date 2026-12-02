begin;

alter table public.romcom_watchlist
  add column if not exists suggested_by text;

alter table public.romcom_rewind_suggestions
  add column if not exists suggested_by text;

commit;
