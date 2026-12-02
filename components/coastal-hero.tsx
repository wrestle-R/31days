"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Opening } from "./opening";

const seasons = ["Winter", "Spring", "Summer", "Autumn"];
function localReading() {
  const now = new Date();
  return {
    minute: now.getHours() * 60 + now.getMinutes(),
    season: Math.floor(((now.getMonth() + 1) % 12) / 3),
  };
}

function Dial({
  label,
  reading,
  value,
  steps,
  increment,
  onChange,
}: {
  label: string;
  reading: string;
  value: number;
  steps: number;
  increment: number;
  onChange: (value: number) => void;
}) {
  const pointer = useRef<number | null>(null);
  function readPointer(event: React.PointerEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < 5) return;
    onChange(
      (Math.round((Math.atan2(x, -y) / (2 * Math.PI)) * steps) + steps) % steps,
    );
  }
  return (
    <div className="instrument">
      <button
        className="dial"
        role="slider"
        aria-label={label}
        aria-valuetext={reading}
        aria-valuemin={0}
        aria-valuemax={steps - 1}
        aria-valuenow={value}
        onPointerDown={(event) => {
          pointer.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          readPointer(event);
        }}
        onPointerMove={(event) => {
          if (pointer.current === event.pointerId) readPointer(event);
        }}
        onLostPointerCapture={() => {
          pointer.current = null;
        }}
        onKeyDown={(event) => {
          const offsets: Record<string, number> = {
            ArrowRight: increment,
            ArrowUp: increment,
            ArrowLeft: -increment,
            ArrowDown: -increment,
          };
          if (
            !Object.hasOwn(offsets, event.key) &&
            event.key !== "Home" &&
            event.key !== "End"
          )
            return;
          event.preventDefault();
          onChange(
            event.key === "Home"
              ? 0
              : event.key === "End"
                ? steps - 1
                : (value + offsets[event.key] + steps) % steps,
          );
        }}
      >
        <span style={{ transform: `rotate(${(value / steps) * 360}deg)` }} />
      </button>
      <div>
        {label}
        <strong>{reading}</strong>
      </div>
    </div>
  );
}

export function CoastalHero() {
  const [local, setLocal] = useState<ReturnType<typeof localReading> | null>(
    null,
  );
  const [manualTime, setTime] = useState<number | null>(null);
  const [manualSeason, setSeason] = useState<number | null>(null);
  useEffect(() => {
    const update = () => {
      const next = localReading();
      setLocal((prev) =>
        prev?.minute === next.minute && prev.season === next.season
          ? prev
          : next,
      );
    };
    const frame = requestAnimationFrame(update),
      timer = setInterval(update, 1000);
    window.addEventListener("focus", update);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);
  const minute = manualTime ?? local?.minute ?? 0,
    season = manualSeason ?? local?.season ?? 0;
  const clock = [Math.floor(minute / 60), minute % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="kicker">December 2026</p>
        <h1>31 Days</h1>
        <p className="subtitle">A December of romantic comedies.</p>
        <div className="instruments">
          <Dial
            label="Time"
            reading={local ? clock : "…"}
            value={minute}
            steps={1440}
            increment={15}
            onChange={setTime}
          />
          <Dial
            label="Season"
            reading={local ? seasons[season] : "…"}
            value={season}
            steps={4}
            increment={1}
            onChange={setSeason}
          />
        </div>
        {(manualTime !== null || manualSeason !== null) && (
          <button
            className="reset-time"
            onClick={() => {
              setTime(null);
              setSeason(null);
            }}
          >
            Reset to local date and time
          </button>
        )}
        <Opening />
      </div>
      <figure className="landscape">
        <Image
          src="/a-day/december-coast.webp"
          alt="A cyclist in a red scarf follows the snowy sea wall under Christmas lights."
          width={1500}
          height={900}
          sizes="(max-width:650px) 92vw, 60vw"
          priority
        />
        <figcaption>December on the coast</figcaption>
      </figure>
    </section>
  );
}
