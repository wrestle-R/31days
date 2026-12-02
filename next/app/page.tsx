import { FilmTimeline } from "@/components/film-timeline";
import { entries } from "@/lib/films";
import { CoastalHero } from "@/components/coastal-hero";

export default function Programme() {
  return (
    <main className="wrap" id="main" tabIndex={-1}>
      <CoastalHero />
      <section className="programme" id="programme">
        <header className="section-head">
          <div>
            <p>As of December 10</p>
            <h2>The programme</h2>
          </div>
          <span>{entries.length} films watched</span>
        </header>
        <FilmTimeline />
      </section>
    </main>
  );
}
