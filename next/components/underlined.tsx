export function Underlined({ children }: { children: string }) {
  return (
    <span className="underlined">
      {children}
      <svg aria-hidden="true" viewBox="0 0 240 12" preserveAspectRatio="none">
        <path d="M2 9Q100 -2 237 5C192 4 123 7 88 10" />
      </svg>
    </span>
  );
}
