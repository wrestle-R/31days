import type { Metadata } from "next";
import Link from "next/link";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { Header } from "@/components/header";
import { ratingKey } from "@/lib/films";

export const metadata: Metadata = {
  title: { default: "31 Days", template: "%s · 31 Days" },
  description: "Russel’s December season of romantic comedies.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
        >
          <a className="skip" href="#main">
            Skip to content
          </a>
          <Header />
          {children}
          <footer className="wrap">
            <h2>The star guide</h2>
            <ul className="key">
              {[...ratingKey].reverse().map((meaning, i) => (
                <li key={meaning}>
                  <span className="stars" aria-label={String(5 - i) + " stars"}>
                    {"★".repeat(5 - i)}
                  </span>
                  {meaning}
                </li>
              ))}
            </ul>
            <p className="source-note">
              I love the little details in Daiki Fujita’s{" "}
              <strong>A Day: Seasons of Youth</strong>. The December image here
              is a Christmas adaptation of his coastal road.{" "}
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://aday.daikifujita.com/"
              >
                Take the ride ↗
              </a>
            </p>
            <div className="colophon">
              <Link href="/">31 Days</Link>
              <span>
                December 2026 ·{" "}
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://russel.is-a.dev/"
                >
                  Russel
                </a>
              </span>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
