export function StarRating({
  rating,
  className,
  showEmpty = true,
}: {
  rating: number;
  className?: string;
  showEmpty?: boolean;
}) {
  const full = Math.floor(rating);
  const half = rating % 1 !== 0;
  return (
    <span className={className} aria-label={`${rating} out of five stars`}>
      <span aria-hidden="true">
        {"★".repeat(full)}
        {half && (
          <span style={{ position: "relative", display: "inline-block" }}>
            ☆
            <span
              style={{ position: "absolute", inset: 0, clipPath: "inset(0 50% 0 0)" }}
            >
              ★
            </span>
          </span>
        )}
        {showEmpty && "☆".repeat(5 - Math.ceil(rating))}
      </span>
    </span>
  );
}
