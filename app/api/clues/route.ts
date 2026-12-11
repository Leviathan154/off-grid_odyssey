import { submitAnswer } from "@/lib/progress.server";
import { getSolverId } from "@/lib/solver";

/** Checks a solver's answer for a clue. Answers never leave the server. */
export async function POST(req: Request) {
  const { clueId, answer } = (await req.json().catch(() => ({}))) as { clueId?: string; answer?: string };
  if (typeof clueId !== "string" || typeof answer !== "string" || answer.length > 200) {
    return Response.json({ error: "Unknown clue or invalid answer." }, { status: 400 });
  }

  const result = await submitAnswer((await getSolverId(true))!, clueId, answer);
  switch (result.status) {
    case "unknown": return Response.json({ error: "Unknown clue or invalid answer." }, { status: 400 });
    case "sealed": return Response.json({ error: "This lead is still sealed." }, { status: 403 });
    case "wrong": return Response.json({ correct: false });
    case "correct": return Response.json({ correct: true, reveal: result.reveal, board: result.board });
  }
}
