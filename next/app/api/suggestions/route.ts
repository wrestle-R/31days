import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { movieDb, movieLists } from "@/lib/movie-db";
import { normalizeTitle, suggesterNameLimit } from "@/lib/films";

const cookieName = "diary-editor";
const digest = (token: string) => createHash("sha256").update(token).digest("hex");

function isSameOrigin(request: Request) {
  // Next can normalize loopback hosts to localhost in request.url.
  const host = request.headers.get("host");
  return !!host && request.headers.get("origin") === `${new URL(request.url).protocol}//${host}`;
}

async function editorHash(request: Request) {
  const jar = await cookies();
  let token = jar.get(cookieName)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    token = randomBytes(32).toString("hex");
    jar.set(cookieName, token, {
      httpOnly: true,
      secure: new URL(request.url).protocol === "https:",
      sameSite: "lax",
      path: "/api/suggestions",
      maxAge: 365 * 24 * 60 * 60,
    });
  }
  return digest(token);
}

function validName(name: unknown): name is string | null | undefined {
  return name == null || (
    typeof name === "string" &&
    name.trim().length <= suggesterNameLimit &&
    !/[\u0000-\u001f\u007f]/u.test(name.trim())
  );
}

function invalidName() {
  return Response.json(
    { error: `Enter a name of up to ${suggesterNameLimit} characters.` },
    { status: 400 },
  );
}

export async function GET(request: Request) {
  try {
    return Response.json(await movieLists(await editorHash(request)), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return Response.json(
      { error: "The watchlist could not be loaded. Please try again." },
      { status: 503 },
    );
  }
}
export async function POST(request: Request) {
  if (!isSameOrigin(request))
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
  if (!validName(input.suggestedBy)) return invalidName();
  const suggestedBy = input.suggestedBy?.trim() || "Anonymous";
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
    const hash = await editorHash(request);
    await movieLists(hash);
    const client = await movieDb().connect();
    try {
      await client.query("begin");
      await client.query("select pg_advisory_xact_lock(31012026)");
      const result = await client.query(
        `insert into romcom_watchlist(tmdb_id,title,year,title_key,suggested_by,editor_hash)
         values ($1,$2,$3,$4,$5,$6)
         on conflict do nothing`,
        [
          input.id,
          movie.title,
          year,
          normalizeTitle(movie.title),
          suggestedBy,
          hash,
        ],
      );
      await client.query("commit");
      return result.rowCount
        ? Response.json(
            { id: normalizeTitle(movie.title), title: movie.title, year, suggestedBy, canEdit: true },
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

export async function PATCH(request: Request) {
  if (!isSameOrigin(request))
    return Response.json({ error: "Edit your name on the watchlist." }, { status: 403 });

  const input = await request.json().catch(() => null);
  if (typeof input?.id !== "string" || !input.id)
    return Response.json({ error: "Choose a film on the watchlist." }, { status: 400 });
  if (typeof input.suggestedBy !== "string" || !validName(input.suggestedBy))
    return invalidName();

  try {
    const { rows } = await movieDb().query(
      `update romcom_watchlist set suggested_by = $1
       where title_key = $2 and editor_hash = $3 and state = 'watchlist'
       returning title_key as id, suggested_by as "suggestedBy"`,
      [input.suggestedBy.trim() || "Anonymous", input.id, await editorHash(request)],
    );
    if (rows.length) return Response.json(rows[0]);
    return Response.json(
      { error: "This suggestion can’t be edited in this browser." },
      { status: 403 },
    );
  } catch {
    return Response.json({ error: "Couldn’t save your name. Try again." }, { status: 503 });
  }
}
