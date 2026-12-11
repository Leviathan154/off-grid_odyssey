/**
 * Client-safe progress types. Nothing here reveals story content: the full story graph
 * (titles, teasers, answers, reveals, owl lines) lives in `lib/story.server.ts`, and the
 * server only ever sends a player the clues they can currently see.
 */

export type Act = 1 | 2;

/** A clue as the board sees it: only clues that are available or already solved are ever sent. */
export type BoardClue = {
  id: string;
  act: Act;
  /** Position in the main chain. Secret clues have no number. */
  order?: number;
  secret: boolean;
  title: string;
  place: string;
  teaser: string;
  x?: number;
  y?: number;
  lat?: number;
  lon?: number;
  solved: boolean;
  reveal?: string;
  solvedAt?: string;
};

export type BoardState = {
  clues: BoardClue[];
  act2Unlocked: boolean;
};

/** Answers are compared case-, space-, accent- and punctuation-insensitively. */
export function normalizeAnswer(s: string): string {
  return s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]/g, "");
}
