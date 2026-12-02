"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { entries, normalizeTitle, watchlist, type Film } from "@/next/lib/films";

const key = "romcom-preview-suggestions";
const updateEvent = "romcom-suggestions";
const emptyData = "[]";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(updateEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(updateEvent, callback);
  };
}

function snapshot() {
  try { return localStorage.getItem(key) ?? emptyData; }
  catch { return emptyData; }
}

function parseFilms(data: string): Film[] {
  try {
    const value = JSON.parse(data);
    return Array.isArray(value)
      ? value.filter((film) => film && typeof film.id === "string" && typeof film.title === "string")
      : [];
  } catch { return []; }
}

function contains(films: (Pick<Film, "title"> & Partial<Film>)[], movie: Film) {
  return films.some((film) => {
    if (film.id === movie.id) return true;
    if (film.year && movie.year && film.year !== movie.year) return false;
    return normalizeTitle(film.title) === normalizeTitle(movie.title);
  });
}

const listed = [...entries, ...watchlist.map((title) => ({ title }))];

export function MovieSuggestions() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("");
  const saved = parseFilms(useSyncExternalStore(subscribe, snapshot, () => emptyData));
  const query = normalizeTitle(input);
  const [search, setSearch] = useState<{ term: string; films: Film[]; source?: "tmdb" | "preview"; error?: string } | null>(null);
  const term = input.trim();
  const canSearch = query.length >= 2;
  const currentSearch = search?.term === term ? search : null;
  const matches = currentSearch?.films ?? [];

  useEffect(() => {
    if (!canSearch) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/movies?q=${encodeURIComponent(term)}`, { signal: controller.signal });
        const result = await response.json();
        if (!controller.signal.aborted) {
          setSearch({ term, films: result.films ?? [], source: result.source, error: result.error });
        }
      } catch {
        if (!controller.signal.aborted) setSearch({ term, films: [], error: "Movie search is unavailable. Please try again." });
      }
    }, 220);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [term, canSearch]);

  function suggest(movie: Film) {
    const current = parseFilms(snapshot());
    if (contains(listed, movie) || contains(current, movie)) {
      setStatus(`${movie.title} is already listed.`);
      return;
    }

    save([...current, movie], `${movie.title} added to your suggestions.`);
  }

  function remove(movie: Film) {
    const current = parseFilms(snapshot());
    if (save(current.filter(({ id }) => id !== movie.id), `${movie.title} removed from your suggestions.`)) {
      inputRef.current?.focus();
    }
  }

  function save(films: Film[], message: string) {
    try {
      localStorage.setItem(key, JSON.stringify(films));
      window.dispatchEvent(new Event(updateEvent));
      setStatus(message);
      return true;
    } catch {
      setStatus("Browser storage is unavailable. The change could not be saved.");
      return false;
    }
  }

  return (
    <section className="suggestions" aria-label="Movie suggestions">
      <div>
        <label htmlFor="film">Movie title</label>
        <div className="suggest-input">
          <Search aria-hidden="true" size={16} />
          <input ref={inputRef} id="film" value={input} autoComplete="off" maxLength={100} placeholder="Try Notting Hill"
            onChange={(event) => { setInput(event.target.value); setStatus(""); }} />
        </div>
      </div>
      <p className="local-note">{currentSearch?.source === "preview" && "Preview catalog. "}Suggestions are saved in this browser.</p>
      {canSearch && (
        <ul className="search-results" aria-label="Search results">
          {!currentSearch ? <li>Searching for movies…</li> : currentSearch.error ? <li>{currentSearch.error}</li> : matches.length ? matches.map((movie) => {
            const action = contains(listed, movie) ? "Already listed" : contains(saved, movie) ? "Suggested" : "Suggest";
            return <li key={movie.id}>
              <div>{movie.title}{movie.year && <small>{movie.year}</small>}</div>
              <button disabled={action !== "Suggest"} onClick={() => suggest(movie)}>
                {action} {action === "Suggest" && <ArrowUpRight data-icon="inline-end" />}
              </button>
            </li>;
          }) : <li>No movies found.</li>}
        </ul>
      )}
      {currentSearch?.source === "tmdb" && <p className="local-note">Movie data from <a target="_blank" rel="noopener noreferrer" href="https://www.themoviedb.org/">TMDB</a>. This product is not endorsed or certified by TMDB.</p>}
      <p className="suggest-status" role="status" aria-live="polite">{status}</p>
      {saved.length > 0 && (
        <div className="saved">
          <h2>Your suggestions</h2>
          <ul>{saved.map((movie) => (
            <li key={movie.id}>
              <div>{movie.title}{typeof movie.year === "number" && <small>{movie.year}</small>}</div>
              <button onClick={() => remove(movie)} aria-label={`Remove ${movie.title}`}>Remove</button>
            </li>
          ))}</ul>
        </div>
      )}
    </section>
  );
}
