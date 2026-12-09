/**
 * PUBLIC clue catalog — safe to ship to the browser.
 * Answers, story reveals and Athena hints live in `lib/clues.server.ts` and never leave the server.
 *
 * Act I pins use x/y in the Ithaca board's 1000×760 coordinate space.
 * Act II pins use real latitude/longitude, projected onto the Mediterranean chart.
 */

export type Act = 1 | 2;

export type Clue = {
  id: string;
  act: Act;
  order: number;
  title: string;
  /** Where on the board the clue is pinned. */
  place: string;
  /** Short, in-world teaser shown on the locked/unsolved card. */
  teaser: string;
  /** Act I: board coordinates. */
  x?: number;
  y?: number;
  /** Act II: geographic coordinates. */
  lat?: number;
  lon?: number;
};

export const CLUES: Clue[] = [
  // ───────────── ACT I · ITHACA ─────────────
 /** { id: "a1-summons", act: 1, order: 1, title: "The Summons", place: "Vathy Harbour", x: 622, y: 488,
    teaser: "An email from a Dr. Ant. A lost set of project files, a hacker group, and a promise of payment. Start with the sender." },
  { id: "a1-front", act: 1, order: 2, title: "The Company Front", place: "Vathy · Head Office", x: 700, y: 540,
    teaser: "Ant's signature links to a corporate website. Polished. Ordinary. Read every page — it will matter again." },
  { id: "a1-staff", act: 1, order: 3, title: "Current Staff", place: "Perachori", x: 640, y: 620,
    teaser: "Somebody on the payroll knows more than they say. Interview the people who are still here." },
  { id: "a1-departed", act: 1, order: 4, title: "The Departed", place: "Stavros", x: 492, y: 262,
    teaser: "A current employee lets slip that several higher-ups left all at once — right around the time the project vanished." },
  { id: "a1-scrubbed", act: 1, order: 5, title: "Scrubbed Records", place: "Anogi", x: 548, y: 340,
    teaser: "Former employees with no trace in any database. Not lost — erased." },
  { id: "a1-redacted", act: 1, order: 6, title: "████████", place: "Kioni", x: 602, y: 262,
    teaser: "A gap in the records. A black bar where a name should be. Something is being hidden on purpose." },
  { id: "a1-uncredited", act: 1, order: 7, title: "Uncredited Projects", place: "Frikes", x: 528, y: 150,
    teaser: "Past projects with nobody credited. Dates that don't line up. Who built these?" },
  { id: "a1-herring", act: 1, order: 8, title: "A Red Herring", place: "Polis Bay", x: 452, y: 300,
    teaser: "One project shines brighter than the rest. Maybe too bright." },
  { id: "a1-prince", act: 1, order: 9, title: "The Prince's Channel", place: "Aetos Isthmus", x: 516, y: 470,
    teaser: "A login to a hacker's Telegram. A direct-message chain with someone called The Prince. They keep saying 'Penelope'." },
  { id: "a1-failsafe", act: 1, order: 10, title: "The Failsafe", place: "Cave of the Nymphs", x: 572, y: 418,
    teaser: "Project Penelope sits behind a failsafe — and a warning: this cannot be released. Turn back." },
  { id: "a1-cutoff", act: 1, order: 11, title: "Cut Off", place: "Arethusa Spring", x: 660, y: 672,
    teaser: "Ant has his files. Ant thanks you. Ant stops answering. What did the hackers mean?" },
  { id: "a1-truth", act: 1, order: 12, title: "The Hackers' Truth", place: "Korax Rock", x: 604, y: 708,
    teaser: "Reaching the hackers is grueling. But they are ready to tell you who they really are — and who Ant really is." },

  // ─────────── ACT II · THE MEDITERRANEAN ───────────
  { id: "a2-troy", act: 2, order: 1, title: "The Last Signal", place: "Troy", lat: 39.96, lon: 26.24,
    teaser: "The last anyone heard, Odysseus was on his way to Troy to clear his name." },
  { id: "a2-ismarus", act: 2, order: 2, title: "The Prince's Trail", place: "Ismarus", lat: 40.9, lon: 25.55,
    teaser: "The Prince searched for Odysseus once, while Ant was only interim CEO. The trail went cold here." },
  { id: "a2-lotus", act: 2, order: 3, title: "Forgetting", place: "Land of the Lotus-Eaters", lat: 33.8, lon: 10.88,
    teaser: "Some who followed him chose to forget. What did they leave behind?" },
  { id: "a2-cyclops", act: 2, order: 4, title: "Nobody", place: "Cave of the Cyclops", lat: 37.75, lon: 15.0,
    teaser: "A single watchful eye. To get past it, you may need to be no one at all." },
  { id: "a2-aeolia", act: 2, order: 5, title: "A Bag of Winds", place: "Aeolia", lat: 38.48, lon: 14.95,
    teaser: "A gift that should never have been opened." },
  { id: "a2-laestrygon", act: 2, order: 6, title: "The Narrow Harbor", place: "Telepylos", lat: 41.39, lon: 9.16,
    teaser: "Twelve ships entered. One left." },
  { id: "a2-circe", act: 2, order: 7, title: "The Enchantress", place: "Aeaea", lat: 41.23, lon: 13.06,
    teaser: "She turns men into something else. Odysseus stayed a year." },
  { id: "a2-underworld", act: 2, order: 8, title: "Voices of the Dead", place: "The Underworld", lat: 40.84, lon: 14.08,
    teaser: "To find your way home, ask the ones who can no longer go anywhere." },
  { id: "a2-sirens", act: 2, order: 9, title: "The Song", place: "Isle of the Sirens", lat: 40.58, lon: 14.43,
    teaser: "Bind yourself to the mast. Listen anyway." },
  { id: "a2-strait", act: 2, order: 10, title: "Between Two Evils", place: "Scylla & Charybdis", lat: 38.25, lon: 15.63,
    teaser: "Six heads on one side, a whirlpool on the other. Choose your loss." },
  { id: "a2-thrinacia", act: 2, order: 11, title: "The Sun's Cattle", place: "Thrinacia", lat: 37.55, lon: 12.7,
    teaser: "Starving, they touched what was forbidden." },
  { id: "a2-ogygia", act: 2, order: 12, title: "Seven Years", place: "Ogygia", lat: 36.05, lon: 14.25,
    teaser: "Held by a goddess who offered him forever." },
  { id: "a2-scheria", act: 2, order: 13, title: "The Storyteller", place: "Scheria", lat: 39.62, lon: 19.92,
    teaser: "Washed ashore with nothing, he finally tells his story." },
  { id: "a2-homecoming", act: 2, order: 14, title: "Homecoming", place: "Ithaca", lat: 38.37, lon: 20.72,
    teaser: "Odysseus tells you what Project Penelope really was." },
]; */

export const actClues = (act: Act) => CLUES.filter((c) => c.act === act).sort((a, b) => a.order - b.order);
export const FINAL_ACT1_CLUE = actClues(1).at(-1)!.id;
export const getClue = (id: string) => CLUES.find((c) => c.id === id);

/** Clues unlock one at a time, in story order. Act II opens only after Act I's final clue. */
export function isAvailable(clue: Clue, solved: Set<string>): boolean {
  if (clue.act === 2 && !solved.has(FINAL_ACT1_CLUE)) return false;
  const prev = actClues(clue.act).find((c) => c.order === clue.order - 1);
  return !prev || solved.has(prev.id);
}

export function normalizeAnswer(s: string): string {
  return s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]/g, "");
}
