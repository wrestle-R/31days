import Image from "next/image";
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
            </time>
            {films.length > 1 && <small>{films.length} films</small>}
          </div>
          <div className="screenings">
            {[...films].reverse().map((film) => (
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
                    {film.time && <> · <time dateTime={film.dateTime}>{film.time}</time></>}
                  </p>
                  <h3>{film.title}</h3>
                  {film.rating !== undefined && <StarRating className="stars" rating={film.rating} />}
                </div>
                {(film.excerpt || film.review) && <div className="review">
                  {film.excerpt && <p>{film.excerpt}</p>}
                  {film.review && <p>{film.review}</p>}
                </div>}
              </article>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}
