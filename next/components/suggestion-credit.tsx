"use client";

import { Pencil, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { suggesterNameLimit, type ListedFilm } from "@/lib/films";

export function SuggestionCredit({
  film,
  onSave,
}: {
  film: ListedFilm;
  onSave: (name: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const anonymous = !film.suggestedBy || film.suggestedBy === "Anonymous";

  if (!film.canEdit) {
    return (
      <small className="movie-credit">
        {film.suggestedBy ? `By ${film.suggestedBy}` : "Someone told me"}
      </small>
    );
  }

  function close() {
    setDraft(null);
    setError("");
    requestAnimationFrame(() => button.current?.focus({ preventScroll: true }));
  }

  async function save() {
    if (saving || draft === null) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/suggestions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: film.id, suggestedBy: draft }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error);
        return;
      }
      onSave(data.suggestedBy);
      close();
    } catch {
      setError("Couldn’t save your name. Try again.");
    } finally {
      setSaving(false);
    }
  }

  if (draft === null) {
    return (
      <button
        ref={button}
        type="button"
        className="movie-credit edit-credit"
        aria-label={anonymous ? `Add your name to ${film.title}` : `By ${film.suggestedBy}. Edit name for ${film.title}`}
        onClick={() => setDraft(anonymous ? "" : film.suggestedBy)}
      >
        {anonymous ? <><Plus size={15} /> Add your name</> : <>By {film.suggestedBy} <Pencil size={14} /></>}
      </button>
    );
  }

  return (
    <form
      className="credit-form"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !saving) close();
      }}
    >
      <label className="suggest-input">
        By
        <input
          autoFocus
          autoComplete="nickname"
          aria-label={`Public name for ${film.title}`}
          value={draft}
          maxLength={suggesterNameLimit}
          onChange={(event) => setDraft(event.target.value)}
          readOnly={saving}
        />
      </label>
      <button type="submit" disabled={saving}>
        {saving ? "Saving…" : !anonymous && !draft.trim() ? "Remove name" : "Save"}
      </button>
      <button type="button" disabled={saving} onClick={close}>Cancel</button>
      {error && <small role="alert">{error}</small>}
    </form>
  );
}
