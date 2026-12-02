import { Pool } from "pg";
import { entries, normalizeTitle, watchlist, type ListedFilm } from "./films";
const globalDb = globalThis as unknown as { moviePool?: Pool };
export function movieDb() {
  if (!process.env.DATABASE_URL) throw new Error("Database is not configured");
  return (globalDb.moviePool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 3,
    connectionTimeoutMillis: 6000,
    statement_timeout: 8000,
  }));
}
// Source watchlist additions promote suggestions. Watched entries always win.
export async function movieLists() {
  const client = await movieDb().connect();
  try {
    await client.query("begin");
    await client.query("select pg_advisory_xact_lock(31012026)");
    await client.query(
      `insert into romcom_watchlist(title_key,title,suggested_by)
       select distinct on (title_key) title_key, title, suggested_by
       from unnest($1::text[], $2::text[], $3::text[]) with ordinality
         as film(title_key, title, suggested_by, position)
       order by title_key, position
       on conflict (title_key) do update set suggested_by = excluded.suggested_by
       where romcom_watchlist.suggested_by is null and excluded.suggested_by is not null`,
      [
        watchlist.map(({ title }) => normalizeTitle(title)),
        watchlist.map(({ title }) => title),
        watchlist.map(({ suggestedBy }) => suggestedBy ?? null),
      ],
    );
    await client.query(
      `insert into romcom_watchlist(title_key,title,state)
       select distinct on (title_key) title_key, title, 'watched'
       from unnest($1::text[], $2::text[]) with ordinality
         as entry(title_key, title, position)
       order by title_key, position
       on conflict (title_key) do update set state='watched'
       where romcom_watchlist.state <> 'watched'`,
      [
        entries.map(({ title }) => normalizeTitle(title)),
        entries.map(({ title }) => title),
      ],
    );
    await client.query(
      `with promoted as (
         delete from romcom_rewind_suggestions s
         using romcom_watchlist w where s.title_key=w.title_key
         returning s.title_key, coalesce(s.suggested_by, 'Anonymous') as suggested_by
       )
       update romcom_watchlist w set suggested_by=p.suggested_by
       from promoted p where p.title_key=w.title_key and w.suggested_by is null`,
    );
    const films = await client.query<ListedFilm>(
      `select title_key as id,title,suggested_by as "suggestedBy"
       from romcom_watchlist where state='watchlist' order by created_at,title`,
    );
    const suggestions = await client.query<ListedFilm>(
      `select id,title,year,suggested_by as "suggestedBy"
       from romcom_rewind_suggestions order by created_at desc`,
    );
    const known = await client.query<{ title_key: string }>(
      "select title_key from romcom_watchlist",
    );
    await client.query("commit");
    return {
      watchlist: films.rows,
      suggestions: suggestions.rows,
      known: known.rows.map((r) => r.title_key),
    };
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}
