import type { Metadata } from "next";
import { MovieSuggestions } from "@/next/components/movie-suggestions";

export const metadata: Metadata = { title: "Suggest a film" };

export default function SuggestPage() {
  return (
    <main id="main" tabIndex={-1} className="frame subpage">
      <div className="subpage-intro">
        <p className="session"><span aria-hidden="true" />December 2026</p>
        <h1>One for <em>the list?</em></h1>
        <p>Tell me which movie I should watch this December.</p>
      </div>
      <MovieSuggestions />
    </main>
  );
}
