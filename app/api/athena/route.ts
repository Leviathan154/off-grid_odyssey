import { getSolverId, getSolved } from "@/lib/solver";

type Rule = {
  triggers: string[];   // phrases to look for (lowercase, no punctuation)
  requires?: string;    // optional: clue id that must be solved first
  reply: string;
};

// First match wins, so put specific rules above general ones.
const RULES: Rule[] = [
  {
    
    triggers: ["advanced engineering test"],
    reply: "*The owl's eyes narrow.* Mr. Stair assigned you this. I wonder why...",
  
  },

  {
    triggers: ["Everything is Connected", "everything is connected", "Everything is connected"],
    reply: "You're right bro. That stuff... is totally connected.",
  },

  // Example of a rule gated on progress:
  // { triggers: ["penelope"], requires: "clue-3", reply: "..." },
  
];

const FALLBACKS = [
  "*The owl tilts its head.*",
  "The owl remains motionless.",
  "The owl stares at you blankly.",
];

const normalize = (s: string) =>
  ` ${s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { messages?: { role: string; content: string }[] };
  const last = [...(body.messages ?? [])].reverse().find((m) => m.role === "user");
  if (!last || typeof last.content !== "string" || !last.content.trim()) {
    return Response.json({ error: "Send a message for O.W.L." }, { status: 400 });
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
