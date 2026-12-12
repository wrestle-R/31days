import type { Metadata } from "next";
import { FilmTimeline } from "@/components/film-timeline";
import { DiaryHero } from "@/components/diary-hero";
import { Opening } from "@/components/opening";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Programme() {
  return (
    <main className="wrap" id="main" tabIndex={-1}>
      <Opening />
      <DiaryHero />
      <section className="programme" id="programme">
        <header className="section-head">
          <h2>The programme</h2>
        </header>
        <FilmTimeline />
      </section>
    </main>
  );
}
