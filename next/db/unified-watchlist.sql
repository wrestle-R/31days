begin;
select pg_advisory_xact_lock(31012026);

alter table public.romcom_watchlist
  add column if not exists year integer,
  add column if not exists tmdb_id text;
create unique index if not exists romcom_watchlist_tmdb_id
  on public.romcom_watchlist(tmdb_id);

insert into public.romcom_watchlist(title_key, title, year, tmdb_id, suggested_by, created_at)
select title_key, title, year, id, coalesce(suggested_by, 'Anonymous'), created_at
from public.romcom_rewind_suggestions
on conflict (title_key) do update set
  year = coalesce(romcom_watchlist.year, excluded.year),
  tmdb_id = coalesce(romcom_watchlist.tmdb_id, excluded.tmdb_id),
  suggested_by = coalesce(romcom_watchlist.suggested_by, excluded.suggested_by);

commit;
