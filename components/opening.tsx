"use client";
import { useRef, useState, useEffect } from "react";
import {
  CirclePlay,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Image from "next/image";
import { entries } from "@/lib/films";

const stops = [1, 2, 3];
export function Opening() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(false);
  const wheelAt = useRef(0);
  const touch = useRef<number | null>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const automatic = useRef(true);

  function close() {
    dialog.current?.close();
  }
  function open() {
    setScene(0);
    dialog.current?.showModal();
    dialog.current?.focus({ preventScroll: true });
    setPlaying(true);
  }
  useEffect(() => {
    try {
      if (sessionStorage.getItem("31days-intro-seen")) return;
    } catch {}
    const frame = requestAnimationFrame(open);
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function key(event: KeyboardEvent) {
      if (!event.isComposing) {
        event.preventDefault();
        close();
      }
    }
    window.addEventListener("keydown", key, true);
    const timer = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? undefined
      : window.setTimeout(() => {
          if (scene === stops.length - 1) close();
          else setScene(scene + 1);
        }, 4800);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", key, true);
      window.clearTimeout(timer);
    };
  }, [playing, scene]);
  function move(amount: number) {
    if (scene + amount >= stops.length) close();
    else setScene(Math.max(0, scene + amount));
  }
  const day = stops[scene];
  const films = entries.filter((film) => film.day === day);
  return (
    <>
      <button
        ref={replay}
        className="play"
        onClick={() => {
          automatic.current = false;
          open();
        }}
      >
        <CirclePlay size={18} /> Replay the opening
      </button>
      <dialog
        ref={dialog}
        className="opening"
        aria-label="31 Days opening sequence"
        onClose={() => {
          setPlaying(false);
          try {
            sessionStorage.setItem("31days-intro-seen", "1");
          } catch {}
          if (automatic.current)
            document.getElementById("main")?.focus({ preventScroll: true });
          else replay.current?.focus();
        }}
        onWheel={(e) => {
          if (Math.abs(e.deltaY) < 10 || Date.now() - wheelAt.current < 750)
            return;
          wheelAt.current = Date.now();
          move(Math.sign(e.deltaY));
        }}
        onTouchStart={(e) => {
          touch.current = e.touches[0].clientY;
        }}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const delta = touch.current - e.changedTouches[0].clientY;
          touch.current = null;
          if (Math.abs(delta) > 45) move(Math.sign(delta));
        }}
      >
        <section className="opening-card">
          <header>
            <span>31 Days</span>
            <span>Day {day}</span>
          </header>
          <div className="opening-posters" key={day}>
            {films.map((film) => (
              <Image
                key={film.id}
                src={"/posters/" + film.id + ".webp"}
                width={128}
                height={192}
                sizes="128px"
                loading="eager"
                alt={film.title + " theatrical poster"}
              />
            ))}
          </div>
          <p className="opening-caption">
            {films.map((film) => film.title).join(" + ")}
          </p>
          <div className="opening-actions">
            <div>
              <button
                disabled={!scene}
                aria-label="Previous day"
                onClick={() => move(-1)}
              >
                <ChevronLeft size={15} />
              </button>
              <button aria-label="Next day" onClick={() => move(1)}>
                <ChevronRight size={15} />
              </button>
            </div>
            <button
              onClick={close}
              aria-label="Enter"
              title="Press any key to skip"
            >
              Enter <ArrowRight size={13} />
            </button>
          </div>
        </section>
      </dialog>
    </>
  );
}
