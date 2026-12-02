import Image from "next/image";
import { entries, programmeDays } from "@/lib/films";
import { CoastalHero } from "@/components/coastal-hero";

export default function Programme() {
  return (
    <main className="wrap" id="main" tabIndex={-1}>
      <CoastalHero />
      <section id="programme" className="programme">
        <header className="section-head">
          <div>
            <p className="kicker">As of December 10</p>
            <h2>The programme</h2>
          </div>
          <span className="count">{entries.length} films watched</span>
        </header>
        <div className="shelf">
          {[...programmeDays].reverse().flatMap(({ films }) =>
            films.map((film, index) => (
              <article key={film.id} className="film">
                <div className="film-date">
                  <time
                    dateTime={"2026-12-" + String(film.day).padStart(2, "0")}
                  >
                    Dec {film.day}
                    {films.length > 1 &&
                      ` · Film ${index + 1} of ${films.length}`}
                  </time>
                  <span>{film.year}</span>
                </div>
                <Image
                  className="poster"
                  src={"/posters/" + film.id + ".webp"}
                  alt={film.title + " poster"}
                  width={260}
                  height={390}
                  sizes="(max-width:600px) 45vw, (max-width:900px) 29vw, 19vw"
                />
                <h3>{film.title}</h3>
                <span
                  className="stars"
                  aria-label={film.rating + " out of five stars"}
                >
                  {"★".repeat(film.rating)}
                  <span aria-hidden="true">{"☆".repeat(5 - film.rating)}</span>
                </span>
                {film.review && (
                  <details>
                    <summary>Opening night notes</summary>
                    <small>{film.time}</small>
                    <p>{film.excerpt}</p>
                    <p>{film.review}</p>
                  </details>
                )}
              </article>
            )),
          )}
        </div>
      </section>
    </main>
  );
}
