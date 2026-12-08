import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { forumPosts, forumThreads } from "@/db/schema";
import { LIMITS } from "@/lib/forum";
import { resolveAuthor } from "@/lib/forum-author";
import { getSolverId } from "@/lib/solver";

export async function POST(req: Request, ctx: RouteContext<"/api/forum/threads/[id]/posts">) {
  const threadId = Number((await ctx.params).id);
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const body = typeof b.body === "string" ? b.body.trim() : "";

  if (!Number.isInteger(threadId)) return Response.json({ error: "Unknown thread." }, { status: 404 });
  if (!body || body.length > LIMITS.body) return Response.json({ error: `Reply must be 1–${LIMITS.body} characters.` }, { status: 400 });

  const [thread] = await db.select({ id: forumThreads.id }).from(forumThreads).where(eq(forumThreads.id, threadId));
  if (!thread) return Response.json({ error: "Unknown thread." }, { status: 404 });

  const author = await resolveAuthor(b.authorName);
  if ("error" in author) return Response.json({ error: author.error }, { status: 400 });
  const { authorName, userId } = author;

  const solverId = (await getSolverId(true))!;
  const [post] = await db.insert(forumPosts).values({ threadId, authorName, solverId, userId, body }).returning({ id: forumPosts.id });
  await db
    .update(forumThreads)
    .set({ replyCount: sql`${forumThreads.replyCount} + 1`, lastPostAt: new Date() })
    .where(eq(forumThreads.id, threadId));
  return Response.json({ id: post.id }, { status: 201 });
}
