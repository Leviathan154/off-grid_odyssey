import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { solves } from "@/db/schema";
import { normalizeAnswer, type Act, type BoardClue, type BoardState } from "./progress";
import { CLUES, OWL_FALLBACKS, OWL_LINES, type ClueNode, type Condition, type MainClue, type OwlLine } from "./story.server";

// ── Graph shape, derived once from the story file ─────────────────────────────

const mainChain = (act: Act) =>
  CLUES.filter((c): c is MainClue => !c.secret && c.act === act).sort((a, b) => a.order - b.order);

/** Solving this opens Act II. */
const FINAL_ACT1_CLUE = mainChain(1).at(-1)!.id;

const CLUE_BY_ID = new Map(CLUES.map((c) => [c.id, c]));

/** Main clues default to "the previous main clue in this act is solved". */
const DEFAULT_REQUIRES = new Map<string, Condition | undefined>();
for (const act of [1, 2] as const) {
  mainChain(act).forEach((c, i, chain) => DEFAULT_REQUIRES.set(c.id, i > 0 ? chain[i - 1].id : undefined));
}

const clueRequires = (c: ClueNode): Condition | undefined => (c.secret ? c.requires : c.requires ?? DEFAULT_REQUIRES.get(c.id));

const phrase = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
/** Every trigger phrase, longest first, with the line it belongs to. */
const OWL_PHRASES = OWL_LINES.flatMap((line) => line.triggers.map((t) => ({ line, p: phrase(t) }))).sort(
  (a, b) => b.p.length - a.p.length,
);

/**
 * The O.W.L. lines a message triggers, in story-file order. Longer phrases claim their words
 * first, so "advanced engineering test 2" never also counts as "advanced engineering test".
 */
function owlMatches(message: string): OwlLine[] {
  let input = phrase(message);
  const hit = new Set<OwlLine>();
  for (const { line, p } of OWL_PHRASES) {
    if (!input.includes(p)) continue;
    hit.add(line);
    input = input.split(p).join("  "); // consume those words; keep the spaces around them
  }
  return OWL_LINES.filter((l) => hit.has(l));
}

validateStory();

// ── Evaluating conditions ─────────────────────────────────────────────────────

/** Ids this player has earned, with when they earned them. */
export type Earned = Map<string, Date>;

export async function getEarned(solverId: string | null): Promise<Earned> {
  if (!solverId) return new Map();
  const rows = await db.select().from(solves).where(eq(solves.solverId, solverId));
  return new Map(rows.map((r) => [r.clueId, r.solvedAt]));
}

const actOpen = (act: Act, earned: Earned) => act === 1 || earned.has(FINAL_ACT1_CLUE);

function holds(cond: Condition | undefined, earned: Earned, seen = new Set<string>()): boolean {
  if (cond === undefined) return true;
  if (typeof cond === "string") return earned.has(cond);
  if ("on" in cond) {
    const clue = CLUE_BY_ID.get(cond.on)!;
    return !earned.has(clue.id) && isAvailable(clue, earned, seen);
  }
  if ("act" in cond) return actOpen(cond.act, earned);
  if ("all" in cond) return cond.all.every((c) => holds(c, earned, seen));
  if ("any" in cond) return cond.any.some((c) => holds(c, earned, seen));
  return !holds(cond.not, earned, seen);
}

/** Whether a clue's card can be opened and answered. */
function isAvailable(clue: ClueNode, earned: Earned, seen = new Set<string>()): boolean {
  if (seen.has(clue.id)) return false; // guards against `on` loops
  seen.add(clue.id);
  const ok = actOpen(clue.act, earned) && holds(clueRequires(clue), earned, seen);
  seen.delete(clue.id);
  return ok;
}

// ── What the board shows ──────────────────────────────────────────────────────

/** The clues this player can see: solved ones, plus the ones open to them now. Nothing else leaves the server. */
export function boardState(earned: Earned): BoardState {
  const clues: BoardClue[] = [];
  for (const act of [1, 2] as const) {
    const ordered = [...mainChain(act), ...CLUES.filter((c) => c.secret && c.act === act)];
    for (const c of ordered) {
      const solvedAt = earned.get(c.id);
      if (!solvedAt && !isAvailable(c, earned)) continue;
      clues.push({
        id: c.id, act: c.act, order: c.secret ? undefined : c.order, secret: !!c.secret,
        title: c.title, place: c.place, teaser: c.teaser, x: c.x, y: c.y, lat: c.lat, lon: c.lon,
        solved: !!solvedAt, reveal: solvedAt ? c.reveal : undefined, solvedAt: solvedAt?.toISOString(),
      });
    }
  }
  return { clues, act2Unlocked: actOpen(2, earned) };
}

// ── Earning things ────────────────────────────────────────────────────────────

const earn = (solverId: string, id: string) => db.insert(solves).values({ solverId, clueId: id }).onConflictDoNothing();

export type AnswerResult =
  | { status: "unknown" | "sealed" | "wrong" }
  | { status: "correct"; reveal: string; board: BoardState };

/** Checks a board answer. Answers never leave the server. */
export async function submitAnswer(solverId: string, clueId: string, answer: string): Promise<AnswerResult> {
  const clue = CLUE_BY_ID.get(clueId);
  if (!clue) return { status: "unknown" };
  const earned = await getEarned(solverId);
  if (!earned.has(clue.id)) {
    if (!isAvailable(clue, earned)) return { status: "sealed" };
    const guess = normalizeAnswer(answer);
    if (!guess || !clue.answers.some((a) => normalizeAnswer(a) === guess)) return { status: "wrong" };
    await earn(solverId, clue.id);
    earned.set(clue.id, new Date());
  }
  return { status: "correct", reveal: clue.reveal, board: boardState(earned) };
}

/** O.W.L.'s reply to a message. Records the line as earned the first time it fires. */
export async function owlReply(solverId: string, message: string): Promise<string> {
  const matching = owlMatches(message);
  if (matching.length) {
    const earned = await getEarned(solverId);
    const line = matching.find((l) => holds(l.requires, earned));
    if (line) {
      if (!earned.has(line.id)) await earn(solverId, line.id);
      return line.reply;
    }
    const locked = matching.find((l) => l.lockedReply)?.lockedReply;
    if (locked) return locked;
  }
  return OWL_FALLBACKS[Math.floor(Math.random() * OWL_FALLBACKS.length)];
}

/** Forgets every O.W.L. line this player has earned (board clues are kept). For admins repeating tests. */
export async function resetOwl(solverId: string): Promise<void> {
  const ids = OWL_LINES.map((l) => l.id);
  if (ids.length) await db.delete(solves).where(and(eq(solves.solverId, solverId), inArray(solves.clueId, ids)));
}

// ── Sanity checks, run when the server starts ─────────────────────────────────

function validateStory() {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const id of [...CLUES.map((c) => c.id), ...OWL_LINES.map((l) => l.id)]) {
    if (ids.has(id)) problems.push(`duplicate id "${id}"`);
    ids.add(id);
  }
  for (const act of [1, 2] as const) {
    const orders = mainChain(act).map((c) => c.order);
    if (new Set(orders).size !== orders.length) problems.push(`two main clues in Act ${act} share an order number`);
  }
  if (!FINAL_ACT1_CLUE) problems.push("Act I has no main clues");

  const check = (owner: string, cond: Condition | undefined) => {
    if (cond === undefined) return;
    if (typeof cond === "string") {
      if (!ids.has(cond)) problems.push(`${owner} requires unknown id "${cond}"`);
    } else if ("on" in cond) {
      if (!CLUE_BY_ID.has(cond.on)) problems.push(`${owner} uses { on: "${cond.on}" }, which is not a clue`);
    } else if ("all" in cond) cond.all.forEach((c) => check(owner, c));
    else if ("any" in cond) cond.any.forEach((c) => check(owner, c));
    else if ("not" in cond) check(owner, cond.not);
  };
  for (const c of CLUES) {
    if (c.secret && !c.requires) problems.push(`secret clue "${c.id}" needs a \`requires\``);
    if (!c.answers.length) problems.push(`clue "${c.id}" has no answers`);
    check(`clue "${c.id}"`, c.requires);
  }
  for (const l of OWL_LINES) {
    if (!l.triggers.length) problems.push(`O.W.L. line "${l.id}" has no triggers`);
    check(`O.W.L. line "${l.id}"`, l.requires);
  }
  if (problems.length) throw new Error(`Story graph problems in lib/story.server.ts:\n- ${problems.join("\n- ")}`);
}
