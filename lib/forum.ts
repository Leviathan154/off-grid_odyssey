export const FORUM_CATEGORIES = [
  { slug: "general", name: "General Discussion", blurb: "Introductions, questions and everything Off-Grid Odyssey." },
  { slug: "act-1", name: "Act I · Ithaca", blurb: "Dr. Ant, the company, the hackers. Mark spoilers!" },
  { slug: "act-2", name: "Act II · The Voyage", blurb: "Following Odysseus across the Mediterranean." },
  { slug: "theories", name: "Theories & Lore", blurb: "Wild ideas, Homer parallels, long reads." },
  { slug: "help", name: "Stuck? Ask Here", blurb: "Ask for nudges. Answer with nudges, not solutions." },
] as const;

export type CategorySlug = (typeof FORUM_CATEGORIES)[number]["slug"];
export const getCategory = (slug: string) => FORUM_CATEGORIES.find((c) => c.slug === slug);

export const LIMITS = { name: 32, title: 120, body: 5000 };

export function cleanName(s: unknown) {
  return typeof s === "string" ? s.trim().replace(/\s+/g, " ").slice(0, LIMITS.name) : "";
}
