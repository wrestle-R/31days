create table if not exists public.romcom_watchlist (
 title_key text primary key, title text not null,
 state text not null default 'watchlist' check (state in ('watchlist','watched')),
 created_at timestamptz not null default now()
);
alter table public.romcom_watchlist enable row level security;
revoke all on public.romcom_watchlist from anon, authenticated;
