import { getCurrentUser } from "@/lib/auth";
import { owlReply, resetOwl } from "@/lib/progress.server";
import { getSolverId } from "@/lib/solver";

/** O.W.L.'s lines, triggers and fallbacks live in lib/story.server.ts. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { messages?: { role: string; content: string }[] };
  const last = [...(body.messages ?? [])].reverse().find((m) => m.role === "user");
  if (!last || typeof last.content !== "string" || !last.content.trim()) {
    return Response.json({ error: "Send a message for O.W.L." }, { status: 400 });
  }

  const reply = await owlReply((await getSolverId(true))!, last.content.slice(0, 2000));

  // Optional: drip the reply out word by word so it still "types".
  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for (const word of reply.split(/(?<=\s)/)) {
        controller.enqueue(encoder.encode(word));
        await new Promise((r) => setTimeout(r, 35));
      }
      controller.close();
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/** Admin only: forget this browser's earned O.W.L. lines so the conversation can be tested again. */
export async function DELETE() {
  const user = await getCurrentUser();
  if (!user?.isAdmin) return Response.json({ error: "Admins only." }, { status: 403 });
  const solverId = await getSolverId();
  if (solverId) await resetOwl(solverId);
  return Response.json({ ok: true });
}
