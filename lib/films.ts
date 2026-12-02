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
  time: "8:15 PM",
  dateTime: "2026-12-01T20:15:00+05:30",
  excerpt:
    "Genuinely good movie, amazingly stacked cast and such an easy watch.",
  review:
    "The comedy gets a little cringey at times, but there's something very comforting about the whole movie. I don't know if it's a good thing or a bad thing, but no matter what Jason Segel does, he's still Marshall to me. The DUDE has mastered the art of playing lovable idiots, and I'm not complaining. something really comforting about seeing the friendship between Paul Rudd and Jason Segel",
};

const sample = (
  id: string,
  title: string,
  year: number,
  day: number,
  rating: number,
) => ({
  id,
  title,
  day,
  year,
  rating,
  time: "",
  dateTime: "",
  excerpt: "",
  review: "",
});

// December 10 preview. The opening-night text is the original watchlog entry.
export const entries = [
  openingNight,
  sample("notting-hill", "Notting Hill", 1999, 2, 4),
  sample("proposal", "The Proposal", 2009, 2, 3),
  sample("10-things", "10 Things I Hate About You", 1999, 3, 5),
  sample("pretty-woman", "Pretty Woman", 1990, 4, 4),
  sample("palm-springs", "Palm Springs", 2020, 5, 4),
  sample("love-actually", "Love Actually", 2003, 7, 3),
  sample("youve-got-mail", "You've Got Mail", 1998, 8, 4),
  sample("about-time", "About Time", 2013, 9, 5),
  sample("holiday", "The Holiday", 2006, 10, 4),
];
export const ratingKey = [
  "Technically a movie.",
  "A movie.",
  "A good movie.",
  "A really good movie.",
  "What a movie.",
];
export const programmeDays = [...new Set(entries.map(({ day }) => day))]
  .sort((a, b) => a - b)
  .map((day) => ({ day, films: entries.filter((film) => film.day === day) }));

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
  ...watchlist.map((title) => ({ id: normalizeTitle(title), title })),
  ...entries.map(({ id, title, year }) => ({ id, title, year })),
];
