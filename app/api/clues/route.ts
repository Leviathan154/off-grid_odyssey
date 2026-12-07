import { getClue, isAvailable, normalizeAnswer } from "@/lib/clues";
import { CLUE_SECRETS } from "@/lib/clues.server";
import { getSolverId, getSolved } from "@/lib/solver";
import { db } from "@/db";
import { solves } from "@/db/schema";

/** Checks a solver's answer for a clue. Answers never leave the server. */
export async function POST(req: Request) {
  const { clueId, answer } = (await req.json().catch(() => ({}))) as { clueId?: string; answer?: string };
  const clue = clueId ? getClue(clueId) : undefined;
  const secret = clue ? CLUE_SECRETS[clue.id] : undefined;
  if (!clue || !secret || typeof answer !== "string" || answer.length > 200) {
    return Response.json({ error: "Unknown clue or invalid answer." }, { status: 400 });
  }

  const solverId = (await getSolverId(true))!;
  const solved = new Set((await getSolved(solverId)).map((s) => s.clueId));
  if (solved.has(clue.id)) return Response.json({ correct: true, reveal: secret.reveal });
  if (!isAvailable(clue, solved)) return Response.json({ error: "This lead is still sealed." }, { status: 403 });

  const guess = normalizeAnswer(answer);
  const correct = guess.length > 0 && secret.answers.some((a) => normalizeAnswer(a) === guess);
  if (!correct) return Response.json({ correct: false });

  await db.insert(solves).values({ solverId, clueId: clue.id }).onConflictDoNothing();
  return Response.json({ correct: true, reveal: secret.reveal });
}
