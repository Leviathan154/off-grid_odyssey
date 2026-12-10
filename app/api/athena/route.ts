import { eq } from "drizzle-orm";
import { db } from "@/db";
import { solves } from "@/db/schema";
import { getSolverId } from "@/lib/solver";

type Rule = {
  triggers: string[];   // phrases to look for (lowercase, no punctuation)
  id?: string;          // optional: name for this step, so later rules can depend on it
  after?: string;       // optional: id of an O.W.L. step the player must have said first
  requires?: string;    // optional: board clue id that must be solved first
  reply: string;
};

// O.W.L. steps are saved in the `solves` table as "owl:<id>". The board ignores
// these rows because they aren't board clue ids, so no schema change is needed.
const OWL_PREFIX = "owl:";

// First match wins, so put specific rules above general ones.
// Saying a step's phrase before its `after` step falls through to a random FALLBACK.
const RULES: Rule[] = [
  {
    id: "engineering-test",
    triggers: ["advanced engineering test"],
    reply: "*The owl's eyes narrow.* Mr. Stair assigned you this. I wonder why...",
  },
  // Example of a chained step (only answers after "engineering-test" was said):
  // { id: "step-2", after: "engineering-test", triggers: ["second phrase"], reply: "..." },
  // Example of a rule gated on board progress:
  // { triggers: ["penelope"], requires: "clue-3", reply: "..." },
];

const FALLBACKS = [
  "*The owl tilts its head.*",
  "The owl remains motionless",
  "The owl stares at you blankly",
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
  const solverId = (await getSolverId(true))!;
  const rows = await db.select({ clueId: solves.clueId }).from(solves).where(eq(solves.solverId, solverId));
  const solved = new Set(rows.map((r) => r.clueId));
  const owlSteps = new Set(
    rows.filter((r) => r.clueId.startsWith(OWL_PREFIX)).map((r) => r.clueId.slice(OWL_PREFIX.length)),
  );

  const rule = RULES.find(
    (r) =>
      (!r.requires || solved.has(r.requires)) &&
      (!r.after || owlSteps.has(r.after)) &&
      r.triggers.some((t) => input.includes(` ${t} `)),
  );
  if (rule?.id && !owlSteps.has(rule.id)) {
    await db.insert(solves).values({ solverId, clueId: OWL_PREFIX + rule.id }).onConflictDoNothing();
  }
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
