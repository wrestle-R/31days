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
// Watched entries take precedence over watchlist additions.
export async function movieLists(editorHash: string) {
  const client = await movieDb().connect();
  try {
    await client.query("begin");
    await client.query("select pg_advisory_xact_lock(31012026)");
    await client.query(
      `insert into romcom_watchlist(title_key,title,suggested_by,year)
       select distinct on (title_key) title_key, title, suggested_by, year
       from unnest($1::text[], $2::text[], $3::text[], $4::integer[]) with ordinality
         as film(title_key, title, suggested_by, year, position)
       order by title_key, position
       on conflict (title_key) do update set
         suggested_by = coalesce(romcom_watchlist.suggested_by, excluded.suggested_by),
         year = coalesce(romcom_watchlist.year, excluded.year)
       where (romcom_watchlist.suggested_by is null and excluded.suggested_by is not null)
          or (romcom_watchlist.year is null and excluded.year is not null)`,
      [
        watchlist.map(({ title }) => normalizeTitle(title)),
        watchlist.map(({ title }) => title),
        watchlist.map(({ suggestedBy }) => suggestedBy ?? null),
        watchlist.map(({ year }) => year ?? null),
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
    const films = await client.query<ListedFilm>(
      `select title_key as id,title,year,
              case when editor_hash is null and suggested_by = 'Russel'
                   then null else suggested_by end as "suggestedBy",
              coalesce(editor_hash = $1, false) as "canEdit"
       from romcom_watchlist where state='watchlist' order by created_at,title`,
      [editorHash],
    );
    const known = await client.query<{ title_key: string }>(
      "select title_key from romcom_watchlist",
    );
    await client.query("commit");
    return {
      watchlist: films.rows,
      suggestions: [], // Older open tabs still read this field.
      known: known.rows.map((r) => r.title_key),
    };
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}
