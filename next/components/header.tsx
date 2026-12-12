"use client";
import { Bookmark } from "lucide-react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { createThemeCurtain } from "@/lib/theme-curtain";

export function Header() {
  const path = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const curtain = useRef<ReturnType<typeof createThemeCurtain> | null>(null);

  useEffect(() => () => {
    curtain.current?.dispose();
    curtain.current = null;
  }, []);

  function toggleTheme() {
    if (!curtain.current) {
      curtain.current = createThemeCurtain((next) => {
        flushSync(() => setTheme(next));
      });
    }
    curtain.current.toggle();
  }
  return (
    <header className="mast wrap">
      <Link href="/" className="wordmark">
        <Image src="/icon.svg" width={28} height={28} alt="" />
        31 Days
      </Link>
      <nav aria-label="Main navigation">
        <Link
          href="/watchlist"
          aria-current={path === "/watchlist" ? "page" : undefined}
        >
          <Bookmark size={17} strokeWidth={1.8} aria-hidden="true" />
          Watchlist
        </Link>
      </nav>
      <button
        type="button"
        className="theme"
        title="Switch color theme"
        aria-label="Switch color theme"
        aria-pressed={resolvedTheme === "dark"}
        onClick={toggleTheme}
      >
        <svg className="theme-dial" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <circle className="theme-orbit" cx="14" cy="14" r="11" stroke="currentColor" strokeWidth="1" strokeDasharray="1 4.76" />
          <circle cx="14" cy="14" r="6.5" stroke="currentColor" strokeWidth="1.5" />
          <path className="theme-eclipse" d="M14 7.5a6.5 6.5 0 0 1 0 13Z" fill="currentColor" />
          <circle className="theme-cue" cx="14" cy="3" r="1.8" fill="currentColor" />
        </svg>
      </button>
    </header>
  );
}
