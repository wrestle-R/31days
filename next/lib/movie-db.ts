import { Pool } from "pg";
import { entries, normalizeTitle, watchlist, type Film } from "./films";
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
    for (const title of watchlist)
      await client.query(
        "insert into romcom_watchlist(title_key,title) values ($1,$2) on conflict do nothing",
        [normalizeTitle(title), title],
      );
    for (const { title } of entries)
      await client.query(
        "insert into romcom_watchlist(title_key,title,state) values ($1,$2,'watched') on conflict (title_key) do update set state='watched'",
        [normalizeTitle(title), title],
      );
    await client.query(
      "delete from romcom_rewind_suggestions s using romcom_watchlist w where s.title_key=w.title_key",
    );
    const films = await client.query<Film>(
      "select title_key as id,title from romcom_watchlist where state='watchlist' order by created_at,title",
    );
    const suggestions = await client.query<Film>(
      "select id,title,year from romcom_rewind_suggestions order by created_at desc",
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
