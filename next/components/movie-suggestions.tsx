"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Minus, Plus, Search } from "lucide-react";
import { SuggestionCredit } from "./suggestion-credit";
import {
  normalizeTitle,
  suggesterNameLimit,
  watchlist,
  type Film,
  type ListedFilm,
} from "@/lib/films";

type Lists = {
  watchlist: ListedFilm[];
  known: string[];
};

function LoadingRows({ kind }: { kind: "watchlist" | "search" }) {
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
  const [name, setName] = useState<string | null>(null);
  const showName = name !== null;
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
        body: JSON.stringify({ id: film.id, suggestedBy: name ?? "" }),
      });
      const data = await response.json();
      if (response.ok) {
        setLists((previous) =>
          previous && {
            ...previous,
            watchlist: [...previous.watchlist.filter(({ id }) => id !== data.id), data],
            known: [...previous.known, data.id],
          },
        );
        setInput("");
        setSearch(null);
        setName(null);
        setStatus(data.title + " added to the watchlist.");
        requestAnimationFrame(() => {
          document.getElementById(`film-${data.id}`)?.querySelector("button")?.focus();
        });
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
            <li key={film.id} id={`film-${film.id}`}>
              <span className="watchlist-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="listed-title">
                {film.title}{film.year && <small className="movie-year">{film.year}</small>}
              </span>
              <SuggestionCredit
                film={film}
                onSave={(suggestedBy) => {
                  setStatus("");
                  listRequest.current?.abort();
                  setLists((current) => current && ({
                    ...current,
                    watchlist: current.watchlist.map((item) =>
                      item.id === film.id ? { ...item, suggestedBy } : item
                    ),
                  }));
                }}
              />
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
          <p role="status">The watchlist could not be loaded.</p>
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
        <div className="suggest-heading">
          <h2 id="suggest-heading">
            <label htmlFor="film">Suggest a film</label>
          </h2>
          <button
            type="button"
            className="name-toggle"
            hidden={!input && !showName}
            disabled={pending !== null}
            aria-expanded={showName}
            aria-controls="name-field"
            onClick={() => setName(showName ? null : "")}
          >
            {showName ? <Minus size={16} /> : <Plus size={16} />}
            {showName ? "Remove name" : "Include my name"}
          </button>
        </div>
        <div className="suggestions">
          <div className="suggest-fields">
            <div className="suggest-input">
              <Search aria-hidden="true" size={19} />
              <input
                readOnly={pending !== null}
                id="film"
                type="search"
                aria-label="Suggest a film by title"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setStatus("");
                }}
                autoComplete="off"
                maxLength={100}
              />
            </div>
            <div className="name-field" id="name-field" hidden={!showName}>
              {showName && (
                <div className="suggest-input">
                  <label htmlFor="suggester">By</label>
                  <input
                    readOnly={pending !== null}
                    id="suggester"
                    aria-label="By (your public name)"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="nickname"
                    autoFocus
                    maxLength={suggesterNameLimit}
                  />
                </div>
              )}
            </div>
          </div>
          {searching && !current && (
            <div role="status" aria-label="Searching for movies">
              <LoadingRows kind="search" />
            </div>
          )}
          {searching && current && (
            <ul className="search-results" aria-label="Search results" data-scrollable>
              {current.error ? (
                <li>{current.error}</li>
              ) : current.films.length ? (
                current.films.map((film) => {
                  const key = normalizeTitle(film.title);
                  const listed = lists?.known.includes(key);
                  const saving = pending === film.id;
                  return (
                    <li key={film.id}>
                      <button
                        type="button"
                        className="result"
                        aria-label={`${listed ? "Already listed" : "Add to watchlist"}, ${film.title} ${film.year ?? ""}`}
                        disabled={!lists || pending !== null || listed}
                        onClick={() => suggest(film)}
                      >
                        <span>
                          {film.title}
                          {film.year && <small>{film.year}</small>}
                        </span>
                        <span className="result-action">
                          {saving ? "Saving…" : listed ? (
                            <><Check size={16} /> Listed</>
                          ) : (
                            <><Plus size={17} /> Add</>
                          )}
                        </span>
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
        </div>
      </section>
    </>
  );
}
