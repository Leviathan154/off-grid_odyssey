import "server-only";
import type { Act } from "./progress";

/**
 * THE STORY GRAPH. Server-only: never import this from a client component.
 *
 * Everything a player can earn lives here, in one place: board clues (main chain and secret)
 * and O.W.L. lines. Each one has an id, and earning it is recorded as a row in the `solves`
 * table. Anything can be gated on anything else with a `requires` condition.
 *
 * ⚠️  Most `answers` below are PLACEHOLDERS so the flow can be tested end-to-end.
 *     Replace them with the real solutions as the puzzles are finalised.
 *
 * Ids are permanent once players have earned them (they are stored in the database), so
 * don't rename an id after launch. The graph is checked when the server starts: an unknown
 * id in a condition, a duplicate id, or a secret clue with no `requires` fails loudly.
 */

/**
 * When something is unlocked.
 *   "a1-front"          the player has earned that id (a clue solved, or an O.W.L. line said)
 *   { on: "a1-staff" }  that clue is the player's open lead right now (available, not solved yet)
 *   { act: 2 }          that act's board is open
 *   { all: [...] }      every condition holds
 *   { any: [...] }      at least one condition holds
 *   { not: ... }        the condition does not hold
 */
export type Condition =
  | string
  | { on: string }
  | { act: Act }
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition };

type ClueBase = {
  id: string;
  act: Act;
  title: string;
  /** Where on the board the clue is pinned. */
  place: string;
  /** Short, in-world teaser shown on the open card. */
  teaser: string;
  /** Act I: x/y in the Ithaca board's 1000×760 space. Act II: real latitude/longitude. */
  x?: number;
  y?: number;
  lat?: number;
  lon?: number;
  /** Every accepted solution. Compared case-, space- and punctuation-insensitively. */
  answers: string[];
  /** Story text pinned to the board once solved. */
  reveal: string;
  /** Graduated nudges, gentlest first. Not shown anywhere yet. */
  hints: string[];
};

/**
 * A clue on the main chain. By default it opens when the previous main clue in its act is
 * solved. Set `requires` to replace that default. Act II clues also always need Act II open.
 */
export type MainClue = ClueBase & { order: number; secret?: false; requires?: Condition };

/** A secret clue: not numbered, not on the red string, and only pinned once `requires` holds. */
export type SecretClue = ClueBase & { secret: true; order?: never; requires: Condition };

export type ClueNode = MainClue | SecretClue;

/**
 * Something O.W.L. says when the player's message contains one of the trigger phrases.
 * Lines are checked top to bottom, and the first one whose `requires` holds is used, so you
 * can give the same phrase different answers at different points in the story.
 * When a line fires, its id is recorded as earned, so clues and other lines can require it.
 */
export type OwlLine = {
  id: string;
  /** Matched as whole words, case- and punctuation-insensitively. */
  triggers: string[];
  requires?: Condition;
  reply: string;
  /** Said when a trigger matches but `requires` doesn't hold (and no other line matches). */
  lockedReply?: string;
};

// ───────────────────────────────────────────────────────────────────────────────
// BOARD CLUES
// ───────────────────────────────────────────────────────────────────────────────

export const CLUES: ClueNode[] = [
  // ───────────── ACT I · ITHACA ─────────────
  {
    id: "a1-summons", act: 1, order: 1, title: "The Summons", place: "Vathy Harbour", x: 622, y: 488,
    teaser: "An email from a Dr. Ant. A lost set of project files, a hacker group, and a promise of payment. Start with the sender.",
    answers: ["dr ant", "ant"],
    reveal: "Dr. Ant is real enough to have a company, a title and a signature. LLC has been hired. The fee is generous. The free publicity is better.",
    hints: ["Who sent the message? Look at more than the words.", "Email senders have profiles. Profiles lead somewhere."],
  },
  {
    id: "a1-front", act: 1, order: 2, title: "The Company Front", place: "Vathy · Head Office", x: 700, y: 540,
    teaser: "Ant's signature links to a corporate website. Polished. Ordinary. Read every page — it will matter again.",
    answers: ["placeholder front"],
    reveal: "The website is pristine — mission statement, leadership page, press releases. Keep it open in a tab. You'll be back.",
    hints: ["Corporate sites hide things in the boring pages.", "Compare the leadership page to the dates in the press releases."],
  },
  {
    id: "a1-staff", act: 1, order: 3, title: "Current Staff", place: "Perachori", x: 640, y: 620,
    teaser: "Somebody on the payroll knows more than they say. Interview the people who are still here.",
    answers: ["placeholder staff"],
    reveal: "Most staff are polished and unhelpful. One isn't. They mention, carefully, that 'a lot of people at the top left at once.'",
    hints: ["Not everyone on the team page is equally guarded.", "Look for the employee whose public profile says more than the company would like."],
  },
  {
    id: "a1-departed", act: 1, order: 4, title: "The Departed", place: "Stavros", x: 492, y: 262,
    teaser: "A current employee lets slip that several higher-ups left all at once — right around the time the project vanished.",
    answers: ["placeholder departed"],
    reveal: "The departures cluster around the same few weeks — the same weeks the project files went missing.",
    hints: ["Timelines matter. When did people leave?", "Line the departures up against when the files disappeared."],
  },
  {
    id: "a1-scrubbed", act: 1, order: 5, title: "Scrubbed Records", place: "Anogi", x: 548, y: 340,
    teaser: "Former employees with no trace in any database. Not lost — erased.",
    answers: ["placeholder scrubbed"],
    reveal: "Search the archive and the former executives simply never existed. No emails, no badges, no payroll. Someone did this on purpose.",
    hints: ["Absence is evidence.", "Check what the company's own archive returns — and what it doesn't."],
  },
  {
    id: "a1-redacted", act: 1, order: 6, title: "████████", place: "Kioni", x: 602, y: 262,
    teaser: "A gap in the records. A black bar where a name should be. Something is being hidden on purpose.",
    answers: ["placeholder redacted"],
    reveal: "Under the black bar: the outline of a name, and a role — Chief Executive.",
    hints: ["Redactions aren't always as thorough as they look.", "Look a little closer at the document itself, not just what it says."],
  },
  {
    id: "a1-uncredited", act: 1, order: 7, title: "Uncredited Projects", place: "Frikes", x: 528, y: 150,
    teaser: "Past projects with nobody credited. Dates that don't line up. Who built these?",
    answers: ["placeholder uncredited"],
    reveal: "Project after project with the credits stripped. But the people who built them left fingerprints in the work.",
    hints: ["Uncredited doesn't mean unsigned.", "Metadata, version notes, file names — creators leave traces."],
  },
  {
    id: "a1-herring", act: 1, order: 8, title: "A Red Herring", place: "Polis Bay", x: 452, y: 300,
    teaser: "One project shines brighter than the rest. Maybe too bright.",
    answers: ["placeholder herring"],
    reveal: "A dead end — a beautifully constructed one. Whoever built it wanted searchers looking the wrong way. Remember the fish.",
    hints: ["Not every lead is meant to be followed.", "Ask who benefits if you chase this one."],
  },
  {
    id: "a1-prince", act: 1, order: 9, title: "The Prince's Channel", place: "Aetos Isthmus", x: 516, y: 470,
    teaser: "A login to a hacker's Telegram. A direct-message chain with someone called The Prince. They keep saying 'Penelope'.",
    answers: ["placeholder prince"],
    reveal: "You're in. A direct-message chain with 'The Prince' — logistics, timings, and one name over and over: Project Penelope.",
    hints: ["The way into the account was mentioned earlier than you think.", "Credentials are often hiding in plain sight on older finds."],
  },
  {
    id: "a1-failsafe", act: 1, order: 10, title: "The Failsafe", place: "Cave of the Nymphs", x: 572, y: 418,
    teaser: "Project Penelope sits behind a failsafe — and a warning: this cannot be released. Turn back.",
    answers: ["placeholder failsafe"],
    reveal: "You break the failsafe. A final message appears: 'This project can't be released. Turn back.' You deliver Penelope to Ant anyway.",
    hints: ["Every lock was designed by someone with a story.", "Think about who Penelope was, and what she was waiting for."],
  },
  {
    id: "a1-cutoff", act: 1, order: 11, title: "Cut Off", place: "Arethusa Spring", x: 660, y: 672,
    teaser: "Ant has his files. Ant thanks you. Ant stops answering. What did the hackers mean?",
    answers: ["placeholder cutoff"],
    reveal: "Ant thanks LLC — then the inbox goes silent. No payment. No publicity. Only the hackers' warning, still echoing.",
    hints: ["When one door closes, try the one you were warned about.", "The hackers left a way to be reached. Find it."],
  },
  {
    id: "a1-truth", act: 1, order: 12, title: "The Hackers' Truth", place: "Korax Rock", x: 604, y: 708,
    teaser: "Reaching the hackers is grueling. But they are ready to tell you who they really are — and who Ant really is.",
    answers: ["antinous"],
    reveal: "The hackers are former employees, loyal to the old CEO, Odysseus. Fired and erased for taking Penelope back. Ant's real name is Antinous — and he's the villain. Find Odysseus. Bring him home.",
    hints: ["Ant is short for something.", "Think of the suitors who crowded Penelope's halls."],
  },

  // ─────────── ACT II · THE MEDITERRANEAN ───────────
  {
    id: "a2-troy", act: 2, order: 1, title: "The Last Signal", place: "Troy", lat: 39.96, lon: 26.24,
    teaser: "The last anyone heard, Odysseus was on his way to Troy to clear his name.",
    answers: ["placeholder troy"],
    reveal: "Odysseus' last message came from Troy: he was going to clear his name and stop Antinous.",
    hints: ["Start where the war began."],
  },
  {
    id: "a2-ismarus", act: 2, order: 2, title: "The Prince's Trail", place: "Ismarus", lat: 40.9, lon: 25.55,
    teaser: "The Prince searched for Odysseus once, while Ant was only interim CEO. The trail went cold here.",
    answers: ["placeholder ismarus"],
    reveal: "The Prince tried to follow him before being fired — the trail went cold. They came back only to steal Penelope before Ant was sworn in.",
    hints: ["The Prince left notes on where they stopped looking."],
  },
  {
    id: "a2-lotus", act: 2, order: 3, title: "Forgetting", place: "Land of the Lotus-Eaters", lat: 33.8, lon: 10.88,
    teaser: "Some who followed him chose to forget. What did they leave behind?",
    answers: ["placeholder lotus"],
    reveal: "Placeholder story reveal for the Lotus-Eaters.",
    hints: ["Placeholder hint."],
  },
  {
    id: "a2-cyclops", act: 2, order: 4, title: "Nobody", place: "Cave of the Cyclops", lat: 37.75, lon: 15.0,
    teaser: "A single watchful eye. To get past it, you may need to be no one at all.",
    answers: ["nobody", "noman"],
    reveal: "Placeholder story reveal for the Cyclops.",
    hints: ["What name did Odysseus give Polyphemus?"],
  },
  {
    id: "a2-aeolia", act: 2, order: 5, title: "A Bag of Winds", place: "Aeolia", lat: 38.48, lon: 14.95,
    teaser: "A gift that should never have been opened.",
    answers: ["placeholder aeolia"],
    reveal: "Placeholder story reveal for Aeolia.",
    hints: ["Placeholder hint."],
  },
  {
    id: "a2-laestrygon", act: 2, order: 6, title: "The Narrow Harbor", place: "Telepylos", lat: 41.39, lon: 9.16,
    teaser: "Twelve ships entered. One left.",
    answers: ["placeholder laestrygon"],
    reveal: "Placeholder story reveal for the Laestrygonians.",
    hints: ["Placeholder hint."],
  },
  {
    id: "a2-circe", act: 2, order: 7, title: "The Enchantress", place: "Aeaea", lat: 41.23, lon: 13.06,
    teaser: "She turns men into something else. Odysseus stayed a year.",
    answers: ["placeholder circe"],
    reveal: "Placeholder story reveal for Circe.",
    hints: ["Placeholder hint."],
  },
  {
    id: "a2-underworld", act: 2, order: 8, title: "Voices of the Dead", place: "The Underworld", lat: 40.84, lon: 14.08,
    teaser: "To find your way home, ask the ones who can no longer go anywhere.",
    answers: ["placeholder underworld"],
    reveal: "Placeholder story reveal for the Underworld.",
    hints: ["Placeholder hint."],
  },
  {
    id: "a2-sirens", act: 2, order: 9, title: "The Song", place: "Isle of the Sirens", lat: 40.58, lon: 14.43,
    teaser: "Bind yourself to the mast. Listen anyway.",
    answers: ["placeholder sirens"],
    reveal: "Placeholder story reveal for the Sirens.",
    hints: ["Placeholder hint."],
  },
  {
    id: "a2-strait", act: 2, order: 10, title: "Between Two Evils", place: "Scylla & Charybdis", lat: 38.25, lon: 15.63,
    teaser: "Six heads on one side, a whirlpool on the other. Choose your loss.",
    answers: ["placeholder strait"],
    reveal: "Placeholder story reveal for Scylla & Charybdis.",
    hints: ["Placeholder hint."],
  },
  {
    id: "a2-thrinacia", act: 2, order: 11, title: "The Sun's Cattle", place: "Thrinacia", lat: 37.55, lon: 12.7,
    teaser: "Starving, they touched what was forbidden.",
    answers: ["placeholder thrinacia"],
    reveal: "Placeholder story reveal for Thrinacia.",
    hints: ["Placeholder hint."],
  },
  {
    id: "a2-ogygia", act: 2, order: 12, title: "Seven Years", place: "Ogygia", lat: 36.05, lon: 14.25,
    teaser: "Held by a goddess who offered him forever.",
    answers: ["placeholder ogygia"],
    reveal: "Placeholder story reveal for Ogygia.",
    hints: ["Placeholder hint."],
  },
  {
    id: "a2-scheria", act: 2, order: 13, title: "The Storyteller", place: "Scheria", lat: 39.62, lon: 19.92,
    teaser: "Washed ashore with nothing, he finally tells his story.",
    answers: ["placeholder scheria"],
    reveal: "Placeholder story reveal for Scheria.",
    hints: ["Placeholder hint."],
  },
  {
    id: "a2-homecoming", act: 2, order: 14, title: "Homecoming", place: "Ithaca", lat: 38.37, lon: 20.72,
    teaser: "Odysseus tells you what Project Penelope really was.",
    answers: ["placeholder homecoming"],
    reveal: "Odysseus explains: Project Penelope was built with Antinous, who wanted it for corruption. Odysseus shut it down and hid it — kept on record because it could still do good. Antinous framed him to get it back.",
    hints: ["Placeholder hint."],
  },

  // ─────────── SECRET CLUES ───────────
  // Example: a lead that only appears in Act II, after O.W.L. has heard about the test,
  // and only while the player is working on the Cyclops.
  // {
  //   id: "s-stair", act: 2, secret: true, title: "Mr. Stair's Notes", place: "Syracuse", lat: 37.07, lon: 15.29,
  //   teaser: "...",
  //   requires: { all: ["owl-aet", { on: "a2-cyclops" }] },
  //   answers: ["..."], reveal: "...", hints: [],
  // },
];

// ───────────────────────────────────────────────────────────────────────────────
// O.W.L.
// ───────────────────────────────────────────────────────────────────────────────

export const OWL_LINES: OwlLine[] = [
  // Test #2 sits ABOVE test #1 on purpose: "advanced engineering test 2" also contains the
  // words "advanced engineering test", and the first line that matches (and is unlocked) wins.
  // Before test #1 has been said, this line is locked, so test #1 answers instead.
  {
    id: "owl-aet-2",
    triggers: ["advanced engineering test 2", "advanced engineering test two"],
    requires: "owl-aet",
    reply: "Stair also told you to create physical puzzles... I wonder if that's connected to this website...",
  },
  {
    id: "owl-aet",
    triggers: ["advanced engineering test"],
    reply: "*The owl's eyes narrow.* Mr. Stair assigned you this. I wonder why...",
  },
  {
    id: "owl-connected",
    triggers: ["everything is connected"],
    requires: "owl-aet-2",
    reply: "You're right bro. That stuff... is totally connected.",
  },

  // Gated on board progress, or only while a particular clue is the open lead:
  // { id: "owl-penelope", triggers: ["penelope"], requires: { on: "a1-prince" }, reply: "..." },
];

/** What O.W.L. says when nothing matches. One is picked at random. */
export const OWL_FALLBACKS = [
  "*The owl tilts its head.*",
  "The owl remains motionless.",
  "The owl stares at you blankly.",
];
