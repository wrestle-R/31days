"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Aperture, Moon, Sun } from "lucide-react";

export function Header() {
  const path = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <header className="mast wrap">
      <Link href="/" className="wordmark">
        <Aperture aria-hidden="true" />
        31 Days
      </Link>
      <nav aria-label="Main navigation">
        {[
          ["/", "Programme"],
          ["/watchlist", "Watchlist"],
          ["/suggest", "Suggest"],
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={path === href ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <button
        className="theme"
        title="Switch color theme"
        aria-label="Switch color theme"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        <Moon className="moon" />
        <Sun className="sun" />
      </button>
    </header>
  );
}
