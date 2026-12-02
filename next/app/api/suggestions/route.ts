import { movieDb, movieLists } from "@/lib/movie-db";
import { normalizeTitle, suggesterNameLimit } from "@/lib/films";
export async function GET() {
  try {
    return Response.json(await movieLists(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json(
      { error: "The watchlist could not be loaded. Please try again." },
      { status: 503 },
    );
  }
}
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return Response.json(
      { error: "Please suggest a film from this website." },
      { status: 403 },
    );
  const input = await request.json().catch(() => null);
  if (typeof input?.id !== "string" || !/^tmdb:[1-9]\d{0,9}$/.test(input.id))
    return Response.json(
      { error: "Choose a movie from search." },
      { status: 400 },
    );
  const name = input.suggestedBy;
  if (
    name != null &&
    (typeof name !== "string" ||
      name.trim().length > suggesterNameLimit ||
      /[\u0000-\u001f\u007f]/u.test(name.trim()))
  ) {
    return Response.json(
      { error: `Enter a name of up to ${suggesterNameLimit} characters.` },
      { status: 400 },
    );
  }
  const suggestedBy = name?.trim() || null;
  try {
    const response = await fetch(
      "https://api.themoviedb.org/3/movie/" + input.id.slice(5),
      {
        headers: { Authorization: "Bearer " + process.env.TMDB_READ_TOKEN },
        signal: AbortSignal.timeout(6000),
      },
    );
    if (!response.ok) throw new Error("Lookup failed");
    const movie = await response.json();
    if (movie.adult || typeof movie.title !== "string")
      return Response.json(
        { error: "Choose a movie from search." },
        { status: 400 },
      );
    const year = Number(movie.release_date?.slice(0, 4)) || null;
    await movieLists();
    const client = await movieDb().connect();
    try {
      await client.query("begin");
      await client.query("select pg_advisory_xact_lock(31012026)");
      const result = await client.query(
        `insert into romcom_watchlist(tmdb_id,title,year,title_key,suggested_by)
         values ($1,$2,$3,$4,$5)
         on conflict do nothing`,
        [
          input.id,
          movie.title,
          year,
          normalizeTitle(movie.title),
          suggestedBy ?? "Anonymous",
        ],
      );
      await client.query("commit");
      return result.rowCount
        ? Response.json(
            { id: normalizeTitle(movie.title), title: movie.title, year, suggestedBy: suggestedBy ?? "Anonymous" },
            { status: 201 },
          )
        : Response.json(
            {
              error:
                "That film is already watched or on the watchlist.",
            },
            { status: 409 },
          );
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  } catch {
    return Response.json(
      { error: "The suggestion could not be saved. Please try again." },
      { status: 503 },
    );
  }
}
