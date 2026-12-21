import { Clock3 } from "lucide-react";
import Image from "next/image";
import { Spoiler } from "./spoiler";
import { StarRating } from "./star-rating";
import { programmeDays } from "@/lib/films";

export function FilmTimeline() {
  return (
    <ol className="timeline">
      {[...programmeDays].reverse().map(({ day, films }) => (
        <li key={day} className="screening-day">
          <div className="day-heading">
            <time dateTime={`2026-12-${String(day).padStart(2, "0")}`}>
              Dec {day}
              <svg viewBox="0 0 100 51" aria-hidden="true">
                <path d="M76 7C46 -1 1 12 3 31C5 54 94 49 97 22C99 5 59 0 34 10" />
              </svg>
            </time>
            {films.length > 1 && <small>{films.length} films</small>}
          </div>
          <div className="screenings">
            {[...films].reverse().map((film) => (
              <article key={film.id} className="screening" data-accent={film.accent}>
                <div className="print">
                  <Image
                    className="poster"
                    src={`/posters/${film.id}.webp`}
                    alt={film.title + " poster"}
                    width={120}
                    height={180}
                    sizes="(max-width:650px) 88px, 120px"
                  />
                </div>
                <div className="film-info">
                  <div className="film-title">
                    <h3>{film.title}</h3>
                    <span>{film.year}</span>
                  </div>
                  <div className="film-meta">
                    {film.rating !== undefined && <StarRating rating={film.rating} />}
                    {film.time && (
                      <time dateTime={film.dateTime}>
                        <Clock3 size={14} aria-hidden="true" />
                        {film.time}
                      </time>
                    )}
                  </div>
                </div>
                {(film.excerpt || film.review || film.spoiler) && (
                  <div className="review">
                    {film.excerpt && <p>{film.excerpt}</p>}
                    {film.review && <p>{film.review}</p>}
                    {film.spoiler && <Spoiler {...film.spoiler} />}
                  </div>
                )}
              </article>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}
