import type { Metadata } from "next";
import "@fontsource/caveat/latin-400.css";
import "@fontsource/caveat/latin-700.css";
import { ThemeProvider } from "next-themes";

import { Header } from "@/next/components/header";
import { ratingKey } from "@/next/lib/films";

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
            <section>
              <h2>The star guide</h2>
              <ul className="key">
                {[...ratingKey].reverse().map((meaning, i) => (
                  <li key={meaning}>
                    <span
                      className="stars"
                      aria-label={String(5 - i) + " stars"}
                    >
                      {"★".repeat(5 - i)}
                    </span>
                    {meaning}
                  </li>
                ))}
              </ul>
            </section>
            <section className="credit">
              <h2>About 31 Days</h2>
              <p>
                A December watchlog by{" "}
                <a
                  href="https://russel.is-a.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Russel
                </a>
                .
              </p>
              <p>
                I love the coastal ride in Daiki Fujita’s{" "}
                <a
                  href="https://aday.daikifujita.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  A Day: Seasons of Youth ↗
                </a>
                . The winter scene here is adapted from it.
              </p>
            </section>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
