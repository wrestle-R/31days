"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { StarRating } from "./star-rating";
import { programmeDays } from "@/lib/films";

const stops = programmeDays.flatMap(({ day, films }) =>
  films.map((film) => ({ day, film })),
);

export function Opening() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [manual, setManual] = useState(false);

  function close() {
    dialog.current?.close();
  }
  const navigate = useCallback((direction: number) => {
    if (direction > 0 && scene === stops.length - 1) {
      close();
      return;
    }
    setManual(true);
    setScene((current) => Math.max(0, Math.min(stops.length - 1, current + direction)));
  }, [scene]);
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
      if (event.isComposing) return;
      if (event.key === "Enter") {
        event.preventDefault();
        close();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        navigate(event.key === "ArrowLeft" ? -1 : 1);
      }
    }
    window.addEventListener("keydown", key, true);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", key, true);
    };
  }, [playing, navigate]);
  useEffect(() => {
    if (!playing || manual) return;
    // Each poster gets a shorter hold, with a readable minimum for longer diaries.
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 2400
      : Math.max(650, 2400 * 0.65 ** scene);
    const timer = window.setTimeout(() => {
      if (scene === stops.length - 1) close();
      else setScene(scene + 1);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [playing, manual, scene]);
  const { day, film } = stops[scene];
  return (
    <dialog
      open
      ref={dialog}
      className="opening"
      aria-label="31 Days opening sequence"
      onCancel={(event) => event.preventDefault()}
      onClose={() => {
        setPlaying(false);
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
    >
      <button className="opening-navigation opening-back" aria-label="Previous movie" onClick={() => navigate(-1)} />
      <section className="opening-card">
        <header>
          <span>Day {day}</span>
          {film.rating !== undefined && <StarRating rating={film.rating} showEmpty={false} />}
        </header>
        <div className="opening-posters" key={film.id}>
          <Image
            src={"/posters/" + film.id + ".webp"}
            width={128}
            height={192}
            sizes="128px"
            loading="eager"
            alt={film.title + " theatrical poster"}
          />
        </div>
        <p className="opening-caption">{film.title}</p>
      </section>
      <button className="opening-navigation opening-next" aria-label="Next movie" onClick={() => navigate(1)} />
    </dialog>
  );
}
