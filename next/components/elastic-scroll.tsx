"use client";
import { useEffect, useRef } from "react";
export function ElasticScroll({ children }: { children: React.ReactNode }) {
  const shell = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let distance = 0;
    let timer: ReturnType<typeof setTimeout>;
    function wheel(event: WheelEvent) {
      if (
        media.matches ||
        event.ctrlKey ||
        document.querySelector("dialog[open]")
      )
        return;
      const scroll = document.scrollingElement;
      if (!scroll) return;
      const atTop = scroll.scrollTop <= 0 && event.deltaY < 0;
      const atBottom =
        Math.ceil(scroll.scrollTop + innerHeight) >= scroll.scrollHeight &&
        event.deltaY > 0;
      if (!atTop && !atBottom) return;
      const target =
        event.target instanceof Element
          ? event.target.closest("textarea,select,[data-scrollable]")
          : null;
      if (target) return;
      event.preventDefault();
      distance = Math.max(-56, Math.min(56, distance - event.deltaY * 0.18));
      if (shell.current) {
        shell.current.style.transition = "transform 140ms ease-out";
        shell.current.style.transform = "translateY(" + distance + "px)";
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        distance = 0;
        if (shell.current) {
          shell.current.style.transition =
            "transform 280ms cubic-bezier(.23,1,.32,1)";
          shell.current.style.transform = "";
        }
      }, 100);
    }
    window.addEventListener("wheel", wheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", wheel);
      clearTimeout(timer);
    };
  }, []);
  return (
    <div className="site-shell" ref={shell}>
      {children}
    </div>
  );
}
