"use client";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useRef } from "react";
import { flushSync } from "react-dom";

export function Header() {
  const path = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const transition = useRef<ViewTransition | null>(null);

  function toggleTheme() {
    const root = document.documentElement;
    const next = root.classList.contains("dark") ? "light" : "dark";
    transition.current?.skipTransition();
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.dataset.themeMotion = "";
      setTheme(next);
      return;
    }
    delete root.dataset.themeMotion;
    root.dataset.themeCurtain = "";
    const current = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
    });
    transition.current = current;
    void current.finished.catch(() => {}).finally(() => {
      if (transition.current === current) {
        transition.current = null;
        delete root.dataset.themeCurtain;
      }
    });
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
