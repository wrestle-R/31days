"use client";
import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { programmeDays } from "@/lib/films";

const stops = programmeDays.flatMap(({ day, films }) =>
  Array.from({ length: Math.ceil(films.length / 2) }, (_, page) => ({
    day,
    films: films.slice(page * 2, page * 2 + 2),
  })),
);
export function Opening() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(true);

  function close() {
    dialog.current?.close();
  }
  useEffect(() => {
    dialog.current?.removeAttribute("open");
    dialog.current?.showModal();
    dialog.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!playing) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function key(event: KeyboardEvent) {
      if (event.isComposing || event.key === "Tab") return;
      event.preventDefault();
      close();
    }
    window.addEventListener("keydown", key, true);
    const timer = window.setTimeout(() => {
      if (scene === stops.length - 1) close();
      else setScene(scene + 1);
    }, 1200);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", key, true);
      window.clearTimeout(timer);
    };
  }, [playing, scene]);
  const { day, films } = stops[scene];
  return (
    <dialog
      open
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
          {films.length === 1 && films[0].rating !== undefined && (
            <span aria-label={films[0].rating + " out of five stars"}>
              {"★".repeat(films[0].rating)}
            </span>
          )}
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
      </section>
    </dialog>
  );
}
