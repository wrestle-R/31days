import { Underlined } from "./underlined";
import { programmeDays } from "@/lib/films";

const watchedDays = new Set(programmeDays.map(({ day }) => day));
const milestones = new Set([1, 5, 10, 15, 20, 25, 31]);

export function DiaryHero() {
  return (
    <section className="diary-hero" aria-labelledby="diary-title">
      <h1 id="diary-title" className="subtitle">
        A December of <Underlined>romantic comedies.</Underlined>
        <svg className="hearts" viewBox="0 0 58 54" aria-hidden="true">
          <path d="M20 45C16 38 0 30 4 17C6 10 13 11 17 22C18 12 25 2 31 6C40 13 22 35 20 45Z" />
          <path d="M33 47C32 40 28 30 33 28Q37 26 39 34C46 23 56 24 52 31C49 37 39 41 33 47Z" />
        </svg>
      </h1>
      <div
        className="month-scale"
        role="img"
        aria-label={`December 2026. Screenings logged on December ${[...watchedDays].join(", ")}. Full month from 1 to 31.`}
      >
        {Array.from({ length: 31 }, (_, index) => {
          const day = index + 1;
          return (
            <span
              className={watchedDays.has(day) ? "has-screening" : undefined}
              key={day}
              aria-hidden="true"
            >
              <span className="month-dot" />
              {milestones.has(day) && <small>{day}</small>}
            </span>
          );
        })}
      </div>
    </section>
  );
}
