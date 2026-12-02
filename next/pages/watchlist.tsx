import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { watchlist } from "@/next/lib/films";

export const metadata: Metadata = { title: "Watchlist" };

export default function WatchlistPage() {
  return (
    <main id="main" tabIndex={-1} className="frame subpage">
      <div className="subpage-intro">
        <p className="session"><span aria-hidden="true" />December 2026</p>
        <h1>The <em>watchlist.</em></h1>
        <p>{watchlist.length} films I might get to this month.</p>
        <Link href="/suggest">Suggest a film <ArrowUpRight data-icon="inline-end" /></Link>
      </div>
      <ol className="watchlist">
        {watchlist.map((title, index) => (
          <li key={title}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{title}</li>
        ))}
      </ol>
    </main>
  );
}
