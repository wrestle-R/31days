"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import {
  normalizeTitle,
  suggesterNameLimit,
  watchlist,
  type Film,
  type ListedFilm,
} from "@/lib/films";

type Lists = {
  watchlist: ListedFilm[];
  suggestions: ListedFilm[];
  known: string[];
};

function LoadingRows({ kind }: { kind: "watchlist" | "search" | "saved" }) {
  const count = kind === "watchlist" ? watchlist.length : 2;
  return (
    <ul className="movie-skeleton" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          {kind === "watchlist" && <span className="skeleton-number" />}
          <span className="skeleton-title" />
          <span className="skeleton-detail" />
        </li>
      ))}
    </ul>
  );
}

export function MovieSuggestions() {
  const [lists, setLists] = useState<Lists | null>(null);
  const [listError, setListError] = useState(false);
  const listRequest = useRef<AbortController | null>(null);
  const [input, setInput] = useState("");
  const [name, setName] = useState("");
  const [search, setSearch] = useState<{
    term: string;
    films: Film[];
    error?: string;
  } | null>(null);
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const refresh = useCallback(async () => {
    listRequest.current?.abort();
    const controller = new AbortController();
    listRequest.current = controller;
    setListError(false);
    try {
      const response = await fetch("/api/suggestions", {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Load failed");
      const data: Lists = await response.json();
      if (!controller.signal.aborted) setLists(data);
    } catch {
      if (!controller.signal.aborted) setListError(true);
    }
  }, []);
  useEffect(() => {
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    onFocus();
    return () => {
      listRequest.current?.abort();
      window.removeEventListener("focus", onFocus);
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
    setPending(film.id);
    setStatus("");
    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: film.id, suggestedBy: name }),
      });
      const data = await response.json();
      if (response.ok) {
        setLists((previous) =>
          previous && {
            ...previous,
            suggestions: [
              data,
              ...previous.suggestions.filter(({ id }) => id !== data.id),
            ],
          },
        );
        setStatus(data.title + " suggested.");
      } else {
        setStatus(data.error);
      }
      if (response.ok || response.status === 409) void refresh();
    } catch {
      setStatus("The suggestion could not be saved. Please try again.");
    } finally {
      setPending(null);
    }
  }
  const searching = normalizeTitle(term).length >= 2;
  const current = search?.term === term ? search : null;
  const loadingLists = !lists && !listError;
  return (
    <>
      {lists ? (
        <ol className="watchlist">
          {lists.watchlist.map((film, index) => (
            <li key={film.id}>
              <span className="watchlist-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="listed-title">{film.title}</span>
              {film.suggestedBy && (
                <small className="movie-credit">
                  {film.suggestedBy === "Russel"
                    ? "Someone told me"
                    : `By ${film.suggestedBy}`}
                </small>
              )}
            </li>
          ))}
        </ol>
      ) : loadingLists && (
        <div
          className="watchlist"
          role="status"
          aria-label="Loading the watchlist"
        >
          <LoadingRows kind="watchlist" />
        </div>
      )}
      {listError && (
        <div className="suggestions list-error">
          <p role="status">The movie lists could not be loaded.</p>
          <button type="button" onClick={refresh}>
            Retry loading
          </button>
        </div>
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
          <div className="suggest-fields">
            <div>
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
            </div>
            <div>
              <label htmlFor="suggester">
                Your name <span>(optional)</span>
              </label>
              <div className="suggest-input">
                <input
                  id="suggester"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="nickname"
                  placeholder="Anonymous"
                  maxLength={suggesterNameLimit}
                  aria-describedby="suggester-hint"
                />
              </div>
              <p id="suggester-hint" className="suggest-hint">
                Your name appears with your suggestion.
              </p>
            </div>
          </div>
          {searching && !current && (
            <div role="status" aria-label="Searching for movies">
              <LoadingRows kind="search" />
            </div>
          )}
          {searching && current && (
            <ul className="search-results" aria-label="Search results">
              {current.error ? (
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
                        type="button"
                        disabled={!lists || pending !== null || label !== "Suggest"}
                        onClick={() => suggest(film)}
                      >
                        {pending === film.id ? "Saving…" : label}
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
          <div className="saved">
            <h2>Community suggestions</h2>
            {loadingLists ? (
              <div role="status" aria-label="Loading community suggestions">
                <LoadingRows kind="saved" />
              </div>
            ) : lists?.suggestions.length ? (
              <ul>
                {lists.suggestions.map((film) => (
                  <li key={film.id}>
                    <span className="listed-title">
                      {film.title}
                      {film.year && (
                        <small className="movie-year">{film.year}</small>
                      )}
                    </span>
                    <small className="movie-credit">
                      By {film.suggestedBy ?? "Anonymous"}
                    </small>
                  </li>
                ))}
              </ul>
            ) : lists && (
              <p className="suggest-hint">No suggestions yet.</p>
            )}
          </div>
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
