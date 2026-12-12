import { StarRating } from "./star-rating";

const words = ["Good", "Ass", "Movie"];
const meanings = ["Good Ass Movie", "Good Movie", "Movie", "Ass Movie", "Ass"];

export function StarGuide() {
  return (
    <section>
      <h2>The star guide</h2>
      <ul className="key">
        {meanings.map((meaning, index) => (
          <li key={meaning}>
            <StarRating rating={5 - index} showEmpty={false} />
            <span className="verdict" role="img" aria-label={meaning}>
              {words.map((word) => (
                <span key={word} className={meaning.includes(word) ? undefined : "crossed"}>
                  {word}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
