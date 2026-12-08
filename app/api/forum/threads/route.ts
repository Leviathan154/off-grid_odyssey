import { db } from "@/db";
import { forumPosts, forumThreads } from "@/db/schema";
import { getCategory, LIMITS } from "@/lib/forum";
import { resolveAuthor } from "@/lib/forum-author";
import { getSolverId } from "@/lib/solver";

export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const title = typeof b.title === "string" ? b.title.trim() : "";
  const body = typeof b.body === "string" ? b.body.trim() : "";
  const category = typeof b.category === "string" ? getCategory(b.category) : undefined;

  if (!category) return Response.json({ error: "Pick a board." }, { status: 400 });
  if (!title || title.length > LIMITS.title) return Response.json({ error: `Title must be 1–${LIMITS.title} characters.` }, { status: 400 });
  if (!body || body.length > LIMITS.body) return Response.json({ error: `Post must be 1–${LIMITS.body} characters.` }, { status: 400 });

  const author = await resolveAuthor(b.authorName);
  if ("error" in author) return Response.json({ error: author.error }, { status: 400 });
  const { authorName, userId } = author;

  const solverId = (await getSolverId(true))!;
  const [thread] = await db
    .insert(forumThreads)
    .values({ category: category.slug, title, authorName, solverId, userId })
    .returning({ id: forumThreads.id });
  await db.insert(forumPosts).values({ threadId: thread.id, authorName, solverId, userId, body });
  return Response.json({ id: thread.id }, { status: 201 });
}
