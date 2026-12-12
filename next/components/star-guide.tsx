const guide = [
  { stars: 5, meaning: "Good Ass Movie", marks: "" },
  { stars: 4, meaning: "Good Movie", marks: "M68 15Q80 13 106 13L71 16L105 16" },
  {
    stars: 3,
    meaning: "Movie",
    marks: "M1 14Q60 9 105 12L4 15L107 20Q87 14 43 14",
  },
  {
    stars: 2,
    meaning: "Ass Movie",
    marks: "M1 16L51 12L5 13L50 16 M122 25Q144 23 178 23",
  },
  { stars: 1, meaning: "Ass", marks: "M0 12L53 15L7 14 M121 13L178 15L126 16" },
];

export function StarGuide() {
  return (
    <section>
      <h2>The star guide</h2>
      <ul className="key">
        {guide.map(({ stars, meaning, marks }) => (
          <li key={stars}>
            <span role="img" aria-label={`${stars} ${stars === 1 ? "star" : "stars"}, ${meaning}`}>
              <span className="verdict">
                <span>Good</span> <span>Ass</span> <span>Movie</span>
                {marks && (
                  <svg aria-hidden="true" viewBox="0 0 180 28" preserveAspectRatio="none">
                    <path d={marks} />
                  </svg>
                )}
              </span>
              <span className="score">{stars}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
