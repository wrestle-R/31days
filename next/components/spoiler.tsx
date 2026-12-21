"use client";

import { useState } from "react";

export function Spoiler({ text, note }: { text: string; note: string }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <button
      type="button"
      className="spoiler"
      aria-expanded={revealed}
      aria-label={revealed ? undefined : "Reveal spoiler"}
      onClick={() => setRevealed(!revealed)}
    >
      <span aria-hidden={!revealed}>
        {text}
        <span className="spoiler-note">{note}</span>
      </span>
    </button>
  );
}
