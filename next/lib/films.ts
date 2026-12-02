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
  sampleReview: false,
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

const sample = (
  id: string,
  title: string,
  year: number,
  day: number,
  rating: number,
  excerpt: string,
) => ({
  id,
  title,
  day,
  year,
  rating,
  time: "",
  dateTime: "",
  sampleReview: true,
  excerpt,
  review: "",
});

// December 10 preview. The opening-night text is the original watchlog entry.
export const entries = [
  openingNight,
  sample(
    "notting-hill",
    "Notting Hill",
    1999,
    2,
    4,
    "The birthday dinner makes fame feel wonderfully beside the point.",
  ),
  sample(
    "proposal",
    "The Proposal",
    2009,
    2,
    3,
    "The Alaska family scenes give the fake engagement some much-needed warmth.",
  ),
  sample(
    "10-things",
    "10 Things I Hate About You",
    1999,
    3,
    5,
    "That stadium serenade earns every second of its ridiculous confidence.",
  ),
  sample(
    "pretty-woman",
    "Pretty Woman",
    1990,
    4,
    4,
    "The opera scene says more about Vivian than the shopping montage.",
  ),
  sample(
    "palm-springs",
    "Palm Springs",
    2020,
    5,
    4,
    "Even an endless wedding gets interesting once both guests know the trick.",
  ),
  sample(
    "love-actually",
    "Love Actually",
    2003,
    7,
    3,
    "Billy Mack and his manager sneak off with the best love story.",
  ),
  sample(
    "youve-got-mail",
    "You've Got Mail",
    1998,
    8,
    4,
    "The emails are sweet. The bookstore rivalry gives them their bite.",
  ),
  sample(
    "about-time",
    "About Time",
    2013,
    9,
    5,
    "The quiet afternoons with Dad linger longer than the big romantic gestures.",
  ),
  sample(
    "holiday",
    "The Holiday",
    2006,
    10,
    4,
    "The cottage gets the postcards, but Iris and Arthur get the heart.",
  ),
];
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
  ...watchlist.map((title) => ({ id: normalizeTitle(title), title })),
  ...entries.map(({ id, title, year }) => ({ id, title, year })),
];
