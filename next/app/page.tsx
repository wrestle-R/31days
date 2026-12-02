import { FilmTimeline } from "@/components/film-timeline";
import { entries } from "@/lib/films";
import { CoastalHero } from "@/components/coastal-hero";

export default function Programme() {
  return (
    <main className="wrap" id="main" tabIndex={-1}>
      <CoastalHero />
      <section className="programme" id="programme">
        <header className="section-head">
          <h2>The programme</h2>
          <span>{entries.length} {entries.length === 1 ? "film" : "films"} watched</span>
        </header>
        <FilmTimeline />
      </section>
    </main>
  );
}
