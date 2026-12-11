import { programmeDays } from "@/lib/films";

const watchedDays = new Set(programmeDays.map(({ day }) => day));
const milestones = new Set([1, 5, 10, 15, 20, 25, 31]);

export function DiaryHero() {
  return (
    <section className="diary-hero" aria-labelledby="diary-title">
      <div className="diary-hero-copy">
        <h1 id="diary-title">31 Days</h1>
        <p className="subtitle">A December of romantic comedies.</p>
      </div>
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
