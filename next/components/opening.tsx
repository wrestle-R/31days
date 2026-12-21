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
  const requested = useRef({ index: 0, direction: 1 });
  const decoded = useRef(new Set<number>());
  const failed = useRef(new Set<number>());
  const [scene, setScene] = useState(0);
  const [ready, setReady] = useState(new Set<number>());
  const [playing, setPlaying] = useState(true);
  const [manual, setManual] = useState(false);

  const close = useCallback(() => {
    dialog.current?.close();
  }, []);
  const requestScene = useCallback((index: number, direction = 1) => {
    while (index >= 0 && index < stops.length && failed.current.has(index)) {
      index += direction;
    }
    if (index < 0) return;
    if (index >= stops.length) {
      close();
      return;
    }
    requested.current = { index, direction };
    if (decoded.current.has(index)) setScene(index);
  }, [close]);
  const navigate = useCallback((direction: number) => {
    if (direction > 0 && requested.current.index === stops.length - 1) {
      close();
      return;
    }
    setManual(true);
    requestScene(Math.max(0, requested.current.index + direction), direction);
  }, [close, requestScene]);

  function posterReady(index: number) {
    if (decoded.current.has(index)) return;
    decoded.current.add(index);
    setReady(new Set(decoded.current));
    if (requested.current.index === index) setScene(index);
  }

  function posterFailed(index: number) {
    failed.current.add(index);
    if (requested.current.index === index) {
      requestScene(index + requested.current.direction, requested.current.direction);
    }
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
  }, [playing, navigate, close]);
  const sceneReady = ready.has(scene);
  useEffect(() => {
    if (!playing || manual || !sceneReady) return;
    const timer = window.setTimeout(() => {
      if (scene === stops.length - 1) close();
      else requestScene(scene + 1);
    }, 750);
    return () => window.clearTimeout(timer);
  }, [playing, manual, scene, sceneReady, close, requestScene]);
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
        {stops.map(({ day, film }, index) => {
          const active = scene === index && ready.has(index);
          return (
            <div
              key={film.dateTime}
              data-accent={film.accent}
              className={`opening-frame${active ? " is-active" : ""}`}
              aria-hidden={!active}
            >
              <header>
                <span>Day {day}</span>
                {film.rating !== undefined && <StarRating rating={film.rating} showEmpty={false} />}
              </header>
              <div className="opening-posters">
                <Image
                  src={"/posters/" + film.id + ".webp"}
                  width={192}
                  height={288}
                  sizes="min(clamp(164px, 44vw, 192px), 34dvh)"
                  loading="eager"
                  fetchPriority={index < 2 ? "high" : "low"}
                  draggable={false}
                  alt={film.title + " theatrical poster"}
                  onLoad={(event) => {
                    void event.currentTarget.decode().then(
                      () => posterReady(index),
                      () => posterFailed(index),
                    );
                  }}
                  onError={() => posterFailed(index)}
                />
              </div>
            </div>
          );
        })}
      </section>
      <button className="opening-navigation opening-next" aria-label="Next movie" onClick={() => navigate(1)} />
    </dialog>
  );
}
