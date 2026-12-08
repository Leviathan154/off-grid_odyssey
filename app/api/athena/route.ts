import { getSolverId, getSolved } from "@/lib/solver";

type Rule = {
  triggers: string[];   // phrases to look for (lowercase, no punctuation)
  requires?: string;    // optional: clue id that must be solved first
  reply: string;
};

// First match wins, so put specific rules above general ones.
const RULES: Rule[] = [
  {
    triggers: ["dr ant", "doctor ant", "docter ant"],
    reply: "*Athena's eyes narrow.* Dr. Ant hired you, yes. But a wise detective asks what a client gains from the hunt.",
  },
  {
    triggers: ["where should i start", "where do i start", "begin", "start"],
    reply: "Begin where every story begins: at home. Ithaca holds more than it shows. Look a little closer.",
  },
  {
    triggers: ["nudge", "hint", "clue"],
    reply: "A gentle nudge, then: read what is *not* written as carefully as what is.",
  },
  {
    triggers: ["stuck", "help", "lost"],
    reply: "Even Odysseus wandered for ten years. Tell the Forum what you have found. Many eyes see further than two.",
  },
  // Example of a rule gated on progress:
  // { triggers: ["penelope"], requires: "clue-3", reply: "..." },
];

const FALLBACKS = [
  "*The owl tilts its head.* I do not know that phrase. Try asking me for a nudge.",
  "Hm. That is not a question I can answer. Ask differently, detective.",
  "The gods are silent on that matter. Perhaps the Forum knows more.",
];

const normalize = (s: string) =>
  ` ${s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { messages?: { role: string; content: string }[] };
  const last = [...(body.messages ?? [])].reverse().find((m) => m.role === "user");
  if (!last || typeof last.content !== "string" || !last.content.trim()) {
    return Response.json({ error: "Send a message for Athena." }, { status: 400 });
  }

  const input = normalize(last.content.slice(0, 2000));
  const solved = new Set((await getSolved(await getSolverId(true))).map((s) => s.clueId));

  const rule = RULES.find(
    (r) => (!r.requires || solved.has(r.requires)) && r.triggers.some((t) => input.includes(` ${t} `)),
  );
  const reply = rule?.reply ?? FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];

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
