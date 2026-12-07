import "server-only";

/**
 * SERVER-ONLY clue secrets. Never import this from a client component.
 *
 * ⚠️  The `answers` below are PLACEHOLDERS so the flow can be tested end-to-end.
 *     Replace them with the real solutions as the puzzles are finalised.
 *     Answers are compared case-, space- and punctuation-insensitively.
 *
 * - answers: every accepted solution for the clue.
 * - reveal:  story text pinned to the board once solved.
 * - hints:   graduated nudges Athena may draw on (gentlest first). Athena never sees `answers`.
 */
export type ClueSecret = { answers: string[]; reveal: string; hints: string[] };

export const CLUE_SECRETS: Record<string, ClueSecret> = {
  // ───────────── ACT I ─────────────
  "a1-summons": {
    answers: ["dr ant", "ant"],
    reveal: "Dr. Ant is real enough to have a company, a title and a signature. LLC has been hired. The fee is generous. The free publicity is better.",
    hints: ["Who sent the message? Look at more than the words.", "Email senders have profiles. Profiles lead somewhere."],
  },
  "a1-front": {
    answers: ["placeholder front"],
    reveal: "The website is pristine — mission statement, leadership page, press releases. Keep it open in a tab. You'll be back.",
    hints: ["Corporate sites hide things in the boring pages.", "Compare the leadership page to the dates in the press releases."],
  },
  "a1-staff": {
    answers: ["placeholder staff"],
    reveal: "Most staff are polished and unhelpful. One isn't. They mention, carefully, that 'a lot of people at the top left at once.'",
    hints: ["Not everyone on the team page is equally guarded.", "Look for the employee whose public profile says more than the company would like."],
  },
  "a1-departed": {
    answers: ["placeholder departed"],
    reveal: "The departures cluster around the same few weeks — the same weeks the project files went missing.",
    hints: ["Timelines matter. When did people leave?", "Line the departures up against when the files disappeared."],
  },
  "a1-scrubbed": {
    answers: ["placeholder scrubbed"],
    reveal: "Search the archive and the former executives simply never existed. No emails, no badges, no payroll. Someone did this on purpose.",
    hints: ["Absence is evidence.", "Check what the company's own archive returns — and what it doesn't."],
  },
  "a1-redacted": {
    answers: ["placeholder redacted"],
    reveal: "Under the black bar: the outline of a name, and a role — Chief Executive.",
    hints: ["Redactions aren't always as thorough as they look.", "Look a little closer at the document itself, not just what it says."],
  },
  "a1-uncredited": {
    answers: ["placeholder uncredited"],
    reveal: "Project after project with the credits stripped. But the people who built them left fingerprints in the work.",
    hints: ["Uncredited doesn't mean unsigned.", "Metadata, version notes, file names — creators leave traces."],
  },
  "a1-herring": {
    answers: ["placeholder herring"],
    reveal: "A dead end — a beautifully constructed one. Whoever built it wanted searchers looking the wrong way. Remember the fish.",
    hints: ["Not every lead is meant to be followed.", "Ask who benefits if you chase this one."],
  },
  "a1-prince": {
    answers: ["placeholder prince"],
    reveal: "You're in. A direct-message chain with 'The Prince' — logistics, timings, and one name over and over: Project Penelope.",
    hints: ["The way into the account was mentioned earlier than you think.", "Credentials are often hiding in plain sight on older finds."],
  },
  "a1-failsafe": {
    answers: ["placeholder failsafe"],
    reveal: "You break the failsafe. A final message appears: 'This project can't be released. Turn back.' You deliver Penelope to Ant anyway.",
    hints: ["Every lock was designed by someone with a story.", "Think about who Penelope was, and what she was waiting for."],
  },
  "a1-cutoff": {
    answers: ["placeholder cutoff"],
    reveal: "Ant thanks LLC — then the inbox goes silent. No payment. No publicity. Only the hackers' warning, still echoing.",
    hints: ["When one door closes, try the one you were warned about.", "The hackers left a way to be reached. Find it."],
  },
  "a1-truth": {
    answers: ["antinous"],
    reveal: "The hackers are former employees, loyal to the old CEO, Odysseus. Fired and erased for taking Penelope back. Ant's real name is Antinous — and he's the villain. Find Odysseus. Bring him home.",
    hints: ["Ant is short for something.", "Think of the suitors who crowded Penelope's halls."],
  },

  // ───────────── ACT II ─────────────
  "a2-troy": { answers: ["placeholder troy"], reveal: "Odysseus' last message came from Troy: he was going to clear his name and stop Antinous.", hints: ["Start where the war began."] },
  "a2-ismarus": { answers: ["placeholder ismarus"], reveal: "The Prince tried to follow him before being fired — the trail went cold. They came back only to steal Penelope before Ant was sworn in.", hints: ["The Prince left notes on where they stopped looking."] },
  "a2-lotus": { answers: ["placeholder lotus"], reveal: "Placeholder story reveal for the Lotus-Eaters.", hints: ["Placeholder hint."] },
  "a2-cyclops": { answers: ["nobody", "noman"], reveal: "Placeholder story reveal for the Cyclops.", hints: ["What name did Odysseus give Polyphemus?"] },
  "a2-aeolia": { answers: ["placeholder aeolia"], reveal: "Placeholder story reveal for Aeolia.", hints: ["Placeholder hint."] },
  "a2-laestrygon": { answers: ["placeholder laestrygon"], reveal: "Placeholder story reveal for the Laestrygonians.", hints: ["Placeholder hint."] },
  "a2-circe": { answers: ["placeholder circe"], reveal: "Placeholder story reveal for Circe.", hints: ["Placeholder hint."] },
  "a2-underworld": { answers: ["placeholder underworld"], reveal: "Placeholder story reveal for the Underworld.", hints: ["Placeholder hint."] },
  "a2-sirens": { answers: ["placeholder sirens"], reveal: "Placeholder story reveal for the Sirens.", hints: ["Placeholder hint."] },
  "a2-strait": { answers: ["placeholder strait"], reveal: "Placeholder story reveal for Scylla & Charybdis.", hints: ["Placeholder hint."] },
  "a2-thrinacia": { answers: ["placeholder thrinacia"], reveal: "Placeholder story reveal for Thrinacia.", hints: ["Placeholder hint."] },
  "a2-ogygia": { answers: ["placeholder ogygia"], reveal: "Placeholder story reveal for Ogygia.", hints: ["Placeholder hint."] },
  "a2-scheria": { answers: ["placeholder scheria"], reveal: "Placeholder story reveal for Scheria.", hints: ["Placeholder hint."] },
  "a2-homecoming": {
    answers: ["placeholder homecoming"],
    reveal: "Odysseus explains: Project Penelope was built with Antinous, who wanted it for corruption. Odysseus shut it down and hid it — kept on record because it could still do good. Antinous framed him to get it back.",
    hints: ["Placeholder hint."],
  },
};
