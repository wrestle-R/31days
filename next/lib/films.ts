export type Film = { id: string; title: string; year?: number };

export const watchlist = [
  "27 Dresses",
  "Crazy Rich Asians",
  "Before Midnight",
  "When Harry Met Sally...",
  "People We Meet on Vacation",
  "Before Sunrise",
  "primetime",
  "13 Going on 30",
  "love hypothesis",
  "Before Sunset",
  "The Last Sunrise",
];

const openingNight = {
  id: "i-love-you-man",
  title: "I Love You, Man",
  day: 1,
  year: 2009,
  rating: 4,
  time: "8:45 PM",
  dateTime: "2026-12-01T20:45:00+05:30",
  excerpt:
    "Genuinely good movie, amazingly stacked cast and such an easy watch.",
  review:
    "The comedy gets a little cringey at times, but there's something very comforting about the whole movie. I don't know if it's a good thing or a bad thing, but no matter what Jason Segel does, he's still Marshall to me. The DUDE has mastered the art of playing lovable idiots, and I'm not complaining. something really comforting about seeing the friendship between Paul Rudd and Jason Segel",
};

export const entries = [openingNight];

export const ratingKey = [
  "Technically a movie.",
  "A movie.",
  "A good movie.",
  "A really good movie.",
  "What a movie.",
];
export const programmeDays = Array.from(
  { length: Math.max(0, ...entries.map((film) => film.day)) },
  (_, index) => ({
    day: index + 1,
    films: entries.filter((film) => film.day === index + 1),
  }),
).filter(({ films }) => films.length > 0);

export const normalizeTitle = (title: string) =>
  title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

export const catalog: Film[] = [
  {
    id: "while-you-were-sleeping",
    title: "While You Were Sleeping",
    year: 1995,
  },
  { id: "moonstruck", title: "Moonstruck", year: 1987 },
  { id: "notting-hill", title: "Notting Hill", year: 1999 },
  { id: "proposal", title: "The Proposal", year: 2009 },
  { id: "10-things", title: "10 Things I Hate About You", year: 1999 },
  { id: "pretty-woman", title: "Pretty Woman", year: 1990 },
  { id: "palm-springs", title: "Palm Springs", year: 2020 },
  { id: "love-actually", title: "Love Actually", year: 2003 },
  { id: "youve-got-mail", title: "You've Got Mail", year: 1998 },
  { id: "about-time", title: "About Time", year: 2013 },
  { id: "holiday", title: "The Holiday", year: 2006 },
  ...watchlist.map((title) => ({ id: normalizeTitle(title), title })),
  ...entries.map(({ id, title, year }) => ({ id, title, year })),
];
