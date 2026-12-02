"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Opening } from "./opening";

const scenes = {
  shore: "The bicycle road curves along the blue coast.",
  blossoms: "Two students cycle beneath flowering cherry trees.",
  "day-train": "A train passes the riders under a bright coastal sky.",
  "last-train": "The last light falls across a train by the sea.",
  sunset: "Golden light follows the road downhill toward the water.",
  autumn: "Autumn leaves frame the winding road.",
  fireworks: "Fireworks light the night sky over the coastal road.",
};
type Scene = keyof typeof scenes;
const reels: Record<string, Scene[]> = {
  Night: ["fireworks", "last-train", "shore"],
  Morning: ["blossoms", "shore", "day-train"],
  Day: ["shore", "day-train", "blossoms"],
  Evening: ["sunset", "autumn", "last-train"],
};
const minuteOfDay = () => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};
export function CoastalHero() {
  const [local, setLocal] = useState<number | null>(null);
  const [manual, setManual] = useState<number | null>(null);
  const drag = useRef<number | null>(null);
  useEffect(() => {
    const update = () => setLocal(minuteOfDay());
    const kickoff = requestAnimationFrame(update);
    const timer = setInterval(update, 1000);
    window.addEventListener("focus", update);
    return () => {
      cancelAnimationFrame(kickoff);
      clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);
  const minute = manual ?? local ?? 720;
  const phase = ["Night", "Morning", "Day", "Evening"][
    Math.floor((minute + 180) / 360) % 4
  ];
  const reel = reels[phase];
  const clock = [Math.floor(minute / 60), minute % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  const stamp = local === null ? "Local time" : phase + " · " + clock;
  function point(event: React.PointerEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - box.left - box.width / 2,
      dy = event.clientY - box.top - box.height / 2;
    if (Math.hypot(dx, dy) < 5) return;
    setManual(
      Math.round(((Math.atan2(dx, -dy) / (2 * Math.PI) + 1) % 1) * 1440) % 1440,
    );
  }
  return (
    <section className={"hero phase-" + phase.toLowerCase()}>
      <div className="hero-copy">
        <p className="kicker">
          <i /> December 2026
        </p>
        <h1>
          31 <em>Days</em>
        </h1>
        <p className="subtitle">A December of romantic comedies.</p>
        <Opening
          backgrounds={reel.map((name) => "/a-day/" + name + ".webp")}
          clock={stamp}
        />
      </div>
      <figure className="landscape">
        <div className="still">
          <Image
            src={"/a-day/" + reel[0] + ".webp"}
            alt={scenes[reel[0]]}
            width={1200}
            height={650}
            sizes="(max-width:600px) 92vw, 60vw"
            priority
          />
          <div className="time-panel">
            <button
              className="dial"
              role="slider"
              aria-label="Scene time"
              title="Drag to change the scene time"
              aria-valuemin={0}
              aria-valuemax={1439}
              aria-valuenow={minute}
              aria-valuetext={stamp}
              onPointerDown={(e) => {
                drag.current = e.pointerId;
                e.currentTarget.setPointerCapture(e.pointerId);
                point(e);
              }}
              onPointerMove={(e) => {
                if (drag.current === e.pointerId) point(e);
              }}
              onLostPointerCapture={() => {
                drag.current = null;
              }}
              onKeyDown={(e) => {
                const offset: Record<string, number> = {
                  ArrowUp: 15,
                  ArrowRight: 15,
                  ArrowDown: -15,
                  ArrowLeft: -15,
                  PageUp: 60,
                  PageDown: -60,
                };
                if (e.key in offset || e.key === "Home" || e.key === "End") {
                  e.preventDefault();
                  setManual(
                    e.key === "Home"
                      ? 0
                      : e.key === "End"
                        ? 1439
                        : (minute + offset[e.key] + 1440) % 1440,
                  );
                }
              }}
            >
              <span style={{ transform: "rotate(" + minute / 4 + "deg)" }} />
            </button>
            <div>
              <strong>{stamp}</strong>
              {manual === null ? (
                <small>Local time</small>
              ) : (
                <button className="reset-time" onClick={() => setManual(null)}>
                  Use local time ↺
                </button>
              )}
            </div>
          </div>
        </div>
        <figcaption>
          <a href="https://aday.daikifujita.com/">A Day · Seasons of Youth ↗</a>
          <span>Daiki Fujita</span>
        </figcaption>
      </figure>
    </section>
  );
}
