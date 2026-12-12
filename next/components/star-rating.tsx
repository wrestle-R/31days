const star = "M11.8 2.1 15 8.4l7 .9-5.2 4.9 1.5 7.1-6.4-3.6-6.3 3.7L7 14.3 1.8 9.6l7-.9Z";

export function StarRating({
  rating,
  showEmpty = true,
}: {
  rating: number;
  showEmpty?: boolean;
}) {
  return (
    <span className="stars" role="img" aria-label={`${rating} out of five stars`}>
      {Array.from({ length: showEmpty ? 5 : Math.ceil(rating) }, (_, i) => (
        <svg key={i} aria-hidden="true" viewBox="0 0 24 24">
          <path
            d={star}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            fill={i + 1 <= rating ? "currentColor" : "none"}
          />
          {i < rating && rating < i + 1 && (
            <path d={star} fill="currentColor" clipPath="inset(0 50% 0 0)" />
          )}
        </svg>
      ))}
    </span>
  );
}
