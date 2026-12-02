"use client";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function Header() {
  const path = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const dark = mounted && resolvedTheme === "dark";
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
        className="theme"
        type="button"
        role="switch"
        aria-label="Dark mode"
        aria-checked={dark}
        title={dark ? "Switch to light mode" : "Switch to dark mode"}
        onClick={() => setTheme(dark ? "light" : "dark")}
      >
        <span className="theme-sky" aria-hidden="true">
          <svg viewBox="0 0 64 30" width="64" height="30" fill="none">
            <defs>
              <mask id="theme-eclipse">
                <circle cx="15" cy="15" r="8" fill="white" />
                <circle className="theme-shadow" cx="3" cy="3" r="7" fill="black" />
              </mask>
            </defs>
            <g className="theme-cloud" fill="#f7f7f2">
              <path d="M34 22a3 3 0 0 1 3-3 5 5 0 0 1 9-2 4 4 0 0 1 6 3 2 2 0 0 1 1 4H36a2 2 0 0 1-2-2Z" />
            </g>
            <g className="theme-stars" fill="#dce7f5">
              <path d="m17 6 1.1 3.1 3.1 1.1-3.1 1.1-1.1 3.1-1.1-3.1-3.1-1.1 3.1-1.1Z" />
              <circle cx="28" cy="16" r="1.2" /><circle cx="10" cy="19" r="1" />
            </g>
            <g className="theme-orbit">
              <circle cx="15" cy="15" r="8" mask="url(#theme-eclipse)" fill="currentColor" />
              <path className="theme-rays" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
                d="M15 3v2m0 20v2M3 15h2m20 0h2M6.5 6.5 8 8m14 14 1.5 1.5m0-17L22 8M8 22l-1.5 1.5" />
            </g>
          </svg>
        </span>
      </button>
    </header>
  );
}
