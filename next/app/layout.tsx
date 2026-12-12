import "./globals.css";
import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource/caveat/latin-400.css";
import "@fontsource/caveat/latin-700.css";
import { ThemeProvider } from "next-themes";

import { ElasticScroll } from "@/components/elastic-scroll";
import { StarGuide } from "@/components/star-guide";
import { Header } from "@/components/header";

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
          <noscript><style>{".opening { display: none !important; }"}</style></noscript>
          <ElasticScroll>
            <a className="skip" href="#main">
              Skip to content
            </a>
            <Header />
            {children}
            <footer className="wrap">
              <StarGuide />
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
              </section>
            </footer>
          </ElasticScroll>
        </ThemeProvider>
      </body>
    </html>
  );
}
