"use client";
import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { normalizeTitle, type Film } from "@/lib/films";
type Lists = { watchlist: Film[]; suggestions: Film[]; known: string[] };
export function MovieSuggestions() {
  const [lists, setLists] = useState<Lists | null>(null);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState<{
    term: string;
    films: Film[];
    error?: string;
  } | null>(null);
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/suggestions", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setLists(data);
      setStatus("");
    } catch {
      setStatus("The movie lists could not be loaded. Please try again.");
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/suggestions", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Load failed");
        setLists(await response.json());
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setStatus("The movie lists could not be loaded. Please try again.");
      });
    window.addEventListener("focus", refresh);
    return () => {
      controller.abort();
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);
  const term = input.trim();
  useEffect(() => {
    if (normalizeTitle(term).length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          "/api/movies?q=" + encodeURIComponent(term),
          { signal: controller.signal },
        );
        const data = await response.json();
        if (!controller.signal.aborted)
          setSearch({ term, films: data.films ?? [], error: data.error });
      } catch {
        if (!controller.signal.aborted)
          setSearch({
            term,
            films: [],
            error: "Movie search is unavailable. Please try again.",
          });
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term]);
  async function suggest(film: Film) {
    setPending(true);
    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: film.id }),
      });
      const data = await response.json();
      await refresh();
      setStatus(response.ok ? film.title + " suggested." : data.error);
    } catch {
      setStatus("The suggestion could not be saved. Please try again.");
    } finally {
      setPending(false);
    }
  }
  const current = search?.term === term ? search : null;
  return (
    <>
      {lists ? (
        <ol className="watchlist">
          {lists.watchlist.map((film, index) => (
            <li key={film.id}>
              <span aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              {film.title}
            </li>
          ))}
        </ol>
      ) : (
        <p>Loading the watchlist…</p>
      )}
      <section
        id="suggest"
        className="watchlist-suggest"
        aria-labelledby="suggest-heading"
      >
        <div className="subpage-intro">
          <h2 id="suggest-heading">Suggest a film</h2>
          <p>Tell me which movie I should watch this December.</p>
        </div>
        <div className="suggestions">
          <label htmlFor="film">Movie title</label>
          <div className="suggest-input">
            <Search aria-hidden="true" size={16} />
            <input
              id="film"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoComplete="off"
              maxLength={100}
              placeholder="Try Notting Hill"
            />
          </div>
          {normalizeTitle(term).length >= 2 && (
            <ul className="search-results" aria-label="Search results">
              {!current ? (
                <li>Searching for movies…</li>
              ) : current.error ? (
                <li>{current.error}</li>
              ) : current.films.length ? (
                current.films.map((film) => {
                  const key = normalizeTitle(film.title);
                  const label = lists?.known.includes(key)
                    ? "Already listed"
                    : lists?.suggestions.some(
                          (s) =>
                            s.id === film.id || normalizeTitle(s.title) === key,
                        )
                      ? "Suggested"
                      : "Suggest";
                  return (
                    <li key={film.id}>
                      <div>
                        {film.title}
                        {film.year && <small>{film.year}</small>}
                      </div>
                      <button
                        disabled={!lists || pending || label !== "Suggest"}
                        onClick={() => suggest(film)}
                      >
                        {label}
                      </button>
                    </li>
                  );
                })
              ) : (
                <li>No movies found.</li>
              )}
            </ul>
          )}
          <p className="suggest-status" role="status">
            {status}
          </p>
          {!lists && status && <button onClick={refresh}>Retry loading</button>}
          {!!lists?.suggestions.length && (
            <div className="saved">
              <h2>Community suggestions</h2>
              <ul>
                {lists.suggestions.map((film) => (
                  <li key={film.id}>
                    {film.title}
                    {film.year && <small>{film.year}</small>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="local-note">
            Movie data from{" "}
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noopener noreferrer"
            >
              TMDB
            </a>
            . This product is not endorsed or certified by TMDB.
          </p>
        </div>
      </section>
    </>
  );
}
