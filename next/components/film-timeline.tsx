import Image from "next/image";
import { programmeDays } from "@/next/lib/films";

export function FilmTimeline() {
  return (
    <ol className="timeline">
      {[...programmeDays].reverse().map(({ day, films }) => (
        <li key={day} className="screening-day">
          <div className="day-heading">
            <time dateTime={`2026-12-${String(day).padStart(2, "0")}`}>
              Dec {day}
            </time>
            {films.length > 1 && <small>{films.length} films</small>}
          </div>
          <div className="screenings">
            {!films.length && <p>No film logged.</p>}
            {films.map((film) => (
              <article key={film.id} className="screening">
                <Image
                  className="poster"
                  src={`/posters/${film.id}.webp`}
                  alt={film.title + " poster"}
                  width={112}
                  height={168}
                  sizes="(max-width:650px) 72px, 112px"
                />
                <div className="film-info">
                  <p>
                    {film.year}
                    {film.time && " · " + film.time}
                  </p>
                  <h3>{film.title}</h3>
                  <span
                    className="stars"
                    aria-label={film.rating + " out of five stars"}
                  >
                    {"★".repeat(film.rating)}
                    {"☆".repeat(5 - film.rating)}
                  </span>
                </div>
                <div className="review">
                  <p>
                    {film.sampleReview && <strong>Sample review · </strong>}
                    {film.excerpt}
                  </p>
                  {film.review && <p>{film.review}</p>}
                </div>
              </article>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}
