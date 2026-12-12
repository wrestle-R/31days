import type { Metadata } from "next";
import { MovieSuggestions } from "@/components/movie-suggestions";
import { Underlined } from "@/components/underlined";

export const metadata: Metadata = {
  title: "Watchlist",
  description: "See what’s on my December watchlist and suggest a romantic comedy.",
  alternates: { canonical: "/watchlist" },
};

export default function WatchlistPage() {
  return (
    <main id="main" tabIndex={-1} className="frame subpage">
      <div className="subpage-intro">
        <p className="session">December 2026</p>
        <h1>
          The <Underlined>watchlist.</Underlined>
        </h1>
        <p>Films I might get to this month.</p>
      </div>
      <MovieSuggestions />
    </main>
  );
}
