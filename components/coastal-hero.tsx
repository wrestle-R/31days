import Image from "next/image";
import { Opening } from "./opening";

export function CoastalHero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="kicker">December 2026</p>
        <h1>31 Days</h1>
        <p className="subtitle">A December of romantic comedies.</p>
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
