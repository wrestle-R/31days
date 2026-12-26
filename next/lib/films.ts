export type Film = { id: string; title: string; year?: number | null };
export type ListedFilm = Film & { suggestedBy: string | null; canEdit: boolean };
export const suggesterNameLimit = 40;

export const watchlist: { title: string; year?: number; suggestedBy?: string }[] = [
  { title: "Before Midnight", suggestedBy: "Russel" },
  { title: "Before Sunrise", suggestedBy: "Russel" },
  { title: "love hypothesis", suggestedBy: "Gavin" },
  { title: "Before Sunset", suggestedBy: "Russel" },
  { title: "Crazy, Stupid, Love.", year: 2011, suggestedBy: "Mayank & Reni" },
];

const openingNight = {
  id: "i-love-you-man",
  title: "I Love You, Man",
  day: 1,
  year: 2009,
  rating: 3.5,
  time: "8:45 PM",
  dateTime: "2026-12-01T20:45:00+05:30",
  excerpt:
    "Genuinely good movie, stacked cast and such an easy watch.",
  review:
    "The comedy gets a little cringey at times, but there's something really comforting about Paul Rudd and Jason Segel's friendship. No matter what Segel does, he's still Marshall to me. The DUDE has mastered the art of playing lovable idiots, and I'm not complaining.",
};

type Screening = Omit<typeof openingNight, "rating" | "excerpt" | "review"> &
  Partial<Pick<typeof openingNight, "rating" | "excerpt" | "review">> & {
    spoiler?: { text: string; note: string };
    accent?: "green";
  };

export const entries: Screening[] = [
  openingNight,
  {
    id: "27-dresses",
    title: "27 Dresses",
    day: 2,
    year: 2008,
    rating: 4,
    time: "12:50 PM",
    dateTime: "2026-12-02T12:50:00+05:30",
    review:
      "Absolutely loved the first act of this movie, which is quite rare in romcoms. The whole jealousy bit was shown quite well. I loved seeing Melora Hardin (Jan from The Office). I felt like a kid who randomly recognized someone walking down the street.",
  },
  {
    id: "yes-man",
    title: "Yes Man",
    day: 2,
    year: 2008,
    rating: 5,
    time: "11:00 PM",
    dateTime: "2026-12-02T23:00:00+05:30",
    review:
      "LOVE THIS MOVIE! I'm not sure of a lot of things in life, but God, I love Jim Carrey. A perfect movie in my opinion, with a perfect cast. The character development from pure sadness in the first act to literally Jim Carrey was wonderful. It's a rare thing to see character development in a romcom, but I loved it.",
  },
  {
    id: "palm-springs",
    title: "Palm Springs",
    day: 3,
    year: 2020,
    rating: 5,
    time: "2:30 PM",
    dateTime: "2026-12-03T14:30:00+05:30",
    review:
      "I loved it. The whole time-loop concept is so cool. One of the few perfect films in my book, at least. Technically a rewatch, but loved it all regardless.",
  },
  {
    id: "50-first-dates",
    title: "50 First Dates",
    day: 5,
    year: 2004,
    rating: 3,
    time: "3:30 PM",
    dateTime: "2026-12-05T15:30:00+05:30",
    review:
      "50 First Dates has to be the most thought-provoking romcom I've seen. On one hand, I find it soo disturbing. On the other, is there a better version of life for her? idk man idk",
  },
  {
    id: "friends-with-benefits",
    title: "Friends with Benefits",
    day: 8,
    year: 2011,
    rating: 3.5,
    time: "8:30 PM",
    dateTime: "2026-12-08T20:30:00+05:30",
    review:
      "One of the rare romcoms that I actually find funny, at least in the first act. Me likey.",
  },
  {
    id: "people-we-meet-on-vacation",
    title: "People We Meet on Vacation",
    day: 9,
    year: 2026,
    rating: 2,
    time: "8:15 PM",
    dateTime: "2026-12-09T20:15:00+05:30",
    review:
      "Hated pretty much the entirety of this movie. “If” anyone’s actually reading these reviews, y’all probably know by now that I have next to no critical thinking when it comes to movies. I usually just classify them as good or gooder. And yet I hated this. I don’t even remember the characters’ names. I guess the only redeeming thing I can think of is that I liked the music. Also, weird ass colour grading.",
  },
  {
    id: "crazy-rich-asians",
    title: "Crazy Rich Asians",
    day: 10,
    year: 2018,
    rating: 4,
    time: "9:00 PM",
    dateTime: "2026-12-10T21:00:00+05:30",
    review:
      "Thoda cheesy, turns out I like that also. Wtf was that cast? Literally every famous Asian dude I have heard of or seen was in this movie.",
  },
  {
    id: "13-going-on-30",
    title: "13 Going on 30",
    day: 11,
    year: 2004,
    rating: 4,
    time: "8:45 PM",
    dateTime: "2026-12-11T20:45:00+05:30",
    review:
      "I liked this a lot. It hit a lot of nice places for me. Yeah, the whole thing gets sorta messed up the longer you think about it. Which is exactly why you don't overthink romcoms.",
  },
  {
    id: "10-things",
    title: "10 Things I Hate About You",
    day: 12,
    year: 1999,
    rating: 4.5,
    time: "11:30 PM",
    dateTime: "2026-12-12T23:30:00+05:30",
    review:
      "I loved this. Heath Ledger and Julia Stiles were so good together. The whole “Can’t Take My Eyes Off You” scene was a little cheesy and I liked it even more for that.",
  },
  {
    id: "40-year-old-virgin",
    title: "The 40 Year-Old Virgin",
    day: 13,
    year: 2005,
    rating: 4,
    time: "11:00 AM",
    dateTime: "2026-12-13T11:00:00+05:30",
    review:
      "Ridiculously stacked cast. Really funny and surprisingly wholesome considering the premise. Steve Carell playing an awkward dude will never not be funny to me. Also, I'm starting to realise how much I enjoy Paul Rudd in literally anything.",
  },
  {
    id: "the-last-sunrise",
    title: "The Last Sunrise",
    day: 14,
    year: 2026,
    rating: 4,
    time: "8:30 PM",
    dateTime: "2026-12-14T20:30:00+05:30",
    review:
      "Went into this pretty closed-minded about newer movies. For some reason the colouring looks soo off to me. But I loved it. I don't think this falls in the same category as romcoms, but good. Love the music.",
  },
  {
    id: "the-map-of-tiny-perfect-things",
    title: "The Map of Tiny Perfect Things",
    day: 15,
    year: 2021,
    rating: 5,
    time: "8:00 PM",
    dateTime: "2026-12-15T20:00:00+05:30",
    review:
      "A 10/10 movie in my books. If you liked Palm Springs, this is a must-watch. I genuinely love this.",
  },
  {
    id: "proposal",
    title: "The Proposal",
    day: 17,
    year: 2009,
    rating: 4,
    time: "1:30 PM",
    dateTime: "2026-12-17T13:30:00+05:30",
    review:
      "Loved it. It's quite funny, and Ryan Reynolds is amazing. Thoda cliché in places, but I had a good time with this one.",
  },
  {
    id: "the-life-list",
    title: "The Life List",
    day: 18,
    year: 2025,
    rating: 2,
    time: "2:00 PM",
    dateTime: "2026-12-18T14:00:00+05:30",
    review:
      "The two stars are for the first part of the movie and the overall concept. I liked both. But I've never seen a movie where the two leads are such unlikable twits while everyone around them seems like a decent human being. Wouldn't recommend this to anyone.",
  },
  {
    id: "notting-hill",
    title: "Notting Hill",
    day: 20,
    year: 1999,
    rating: 4.5,
    time: "3:30 PM",
    dateTime: "2026-12-20T15:30:00+05:30",
    review:
      "World class movie, absolutely loved it, and his friends seem like such a nice bunch of dudes to chill with.",
  },
  {
    id: "avengers-doomsday",
    title: "Avengers: Doomsday",
    day: 21,
    year: 2026,
    rating: 3,
    time: "11:00 AM",
    dateTime: "2026-12-21T11:00:00+05:30",
    accent: "green",
    review: "Not really a romcom, but I watched it today, so here we are.",
    spoiler: {
      text: "It really was life-draining. I'd sum it up with the triple D's. Doom, Despair, Desolation.",
      note: "These aren't even spoilers, but I know how seriously people take these Marvel movies.",
    },
  },
  {
    id: "heart-of-the-beast",
    title: "Heart of the Beast",
    day: 22,
    year: 2026,
    rating: 3,
    time: "1:00 PM",
    dateTime: "2026-12-22T13:00:00+05:30",
    review:
      "Not really a romcom. I liked it, but I kept thinking it was building up to something. Then it ended without much of a payoff. Pretty mid overall.",
  },
  {
    id: "the-uprising",
    title: "The Uprising",
    day: 23,
    year: 2026,
    rating: 3.5,
    time: "8:00 PM",
    dateTime: "2026-12-23T20:00:00+05:30",
    review:
      "Not really a romcom either. I liked this one. Wouldn't call it amazing, but three and a half feels about right.",
  },
  {
    id: "when-harry-met-sally",
    title: "When Harry Met Sally...",
    day: 26,
    year: 1989,
    rating: 4,
    time: "12:00 PM",
    dateTime: "2026-12-26T12:00:00+05:30",
    review:
      "Liked it for the most part. Their whole dynamic felt wasted on a relationship tbh. Maybe an unpopular opinion, but I think they were better off as friends.",
  },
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
  { id: "proposal", title: "The Proposal", year: 2009 },
  { id: "pretty-woman", title: "Pretty Woman", year: 1990 },
  { id: "love-actually", title: "Love Actually", year: 2003 },
  { id: "youve-got-mail", title: "You've Got Mail", year: 1998 },
  { id: "about-time", title: "About Time", year: 2013 },
  { id: "holiday", title: "The Holiday", year: 2006 },
  ...watchlist.map(({ title, year }) => ({ id: normalizeTitle(title), title, year })),
  ...entries.map(({ id, title, year }) => ({ id, title, year })),
];
