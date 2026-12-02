import { catalog, normalizeTitle, type Film } from "@/next/lib/films";

type TmdbMovie = { id: number; title: string; release_date?: string };

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  const token = process.env.TMDB_READ_TOKEN;
  const source = token ? "tmdb" : "preview";
  if (query.length > 100) return Response.json({ error: "Movie titles must be 100 characters or fewer." }, { status: 400 });
  const normalized = normalizeTitle(query);
  if (normalized.length < 2) return Response.json({ films: [], source });

  if (!token) {
    const films = catalog.filter(({ title }) => normalizeTitle(title).includes(normalized)).slice(0, 8);
    return Response.json({ films, source });
  }

  const url = new URL("https://api.themoviedb.org/3/search/movie");
  url.search = new URLSearchParams({ query, include_adult: "false", language: "en-US" }).toString();

  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 300 },
    });
    if (!response.ok) throw new Error("TMDB request failed");
    const { results } = await response.json() as { results: TmdbMovie[] };
    const films = new Map<number, Film>();
    for (const movie of results) {
      if (!Number.isSafeInteger(movie.id) || typeof movie.title !== "string" || films.has(movie.id)) continue;
      const year = Number(movie.release_date?.slice(0, 4));
      films.set(movie.id, { id: `tmdb:${movie.id}`, title: movie.title, year: year > 0 ? year : undefined });
      if (films.size === 8) break;
    }
    return Response.json({ films: [...films.values()], source });
  } catch {
    return Response.json({ error: "Movie search is unavailable. Please try again." }, { status: 502 });
  }
}
