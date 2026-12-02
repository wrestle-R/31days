import Image from "next/image";
import { entries } from "@/lib/films";
import { Opening } from "@/components/opening";

export default function Programme() {
  return <main className="wrap" id="main" tabIndex={-1}>
    <section className="hero">
      <div className="hero-copy"><p className="kicker"><i/> December 2026</p><h1>31 <em>Days</em></h1>
      <p className="subtitle">A December of romantic comedies.</p>
      <Opening/></div>
      <figure className="landscape"><Image src="/coast.webp" alt="A cyclist follows a winter road past a little cinema on the Japanese coast" width={1200} height={800} priority/><figcaption>December on the coast <span>01 / 03</span></figcaption></figure>
    </section>
    <section id="programme" className="programme"><header className="section-head"><div><p className="kicker">As of December 10</p><h2>The programme</h2></div><span className="count">{entries.length} films watched</span></header>
    <div className="shelf">{[...entries].reverse().map(film=><article key={film.id} className="film">
      <div className="film-date"><time dateTime={'2026-12-'+String(film.day).padStart(2,'0')}>Dec {film.day}</time><span>{film.year}</span></div>
      <Image className="poster" src={'/posters/'+film.id+'.webp'} alt={film.title+' poster'} width={260} height={390} sizes="(max-width:600px) 45vw, (max-width:900px) 29vw, 19vw"/>
      <h3>{film.title}</h3><span className="stars" aria-label={film.rating+" out of five stars"}>{"★".repeat(film.rating)}<span aria-hidden="true">{"☆".repeat(5-film.rating)}</span></span>
      {film.review && <details><summary>Opening night notes</summary><small>{film.time}</small><p>{film.excerpt}</p><p>{film.review}</p></details>}
    </article>)}</div></section>
  </main>;
}
