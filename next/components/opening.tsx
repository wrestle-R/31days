"use client";
import { useRef, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { programmeDays } from "@/next/lib/films";

const stops = programmeDays.flatMap(({ day, films }) =>
  Array.from(
    { length: Math.max(1, Math.ceil(films.length / 2)) },
    (_, page) => ({
      day,
      films: films.slice(page * 2, page * 2 + 2),
    }),
  ),
);
export function Opening() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(false);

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
    const frame = requestAnimationFrame(open);
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function key(event: KeyboardEvent) {
      if (event.isComposing || event.key === "Tab") return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        setScene(
          (index) =>
            (index + (event.key === "ArrowLeft" ? -1 : 1) + stops.length) %
            stops.length,
        );
        return;
      }
      if (
        event.target instanceof HTMLButtonElement &&
        ["Enter", " "].includes(event.key)
      )
        return;
      event.preventDefault();
      close();
    }
    window.addEventListener("keydown", key, true);
    const timer = window.setTimeout(() => {
      if (scene === stops.length - 1) close();
      else setScene(scene + 1);
    }, 2200);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", key, true);
      window.clearTimeout(timer);
    };
  }, [playing, scene]);
  const { day, films } = stops[scene];
  return (
    <dialog
      ref={dialog}
      className="opening"
      aria-label="31 Days opening sequence"
      onClose={() => {
        setPlaying(false);
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
      onClick={close}
    >
      <section className="opening-card">
        <header>
          <span>Day {day}</span>
          {films.length > 0 && <span aria-label="Four stars">★★★★</span>}
        </header>
        <div className="opening-posters" key={day}>
          {films.length === 0 && <p>No film logged.</p>}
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
        <div className="reel-controls">
          <button
            aria-label="Previous slide"
            onClick={(event) => {
              event.stopPropagation();
              setScene((index) => (index + stops.length - 1) % stops.length);
            }}
          >
            <ChevronLeft size={20} />
          </button>
          <button
            aria-label="Next slide"
            onClick={(event) => {
              event.stopPropagation();
              setScene((index) => (index + 1) % stops.length);
            }}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </section>
    </dialog>
  );
}
