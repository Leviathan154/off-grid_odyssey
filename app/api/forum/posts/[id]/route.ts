import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { forumPosts, forumThreads } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { canDeletePost } from "@/lib/forum-data";
import { getSolverId } from "@/lib/solver";

/** Deletes a post. Removing a thread's opening post removes the whole thread. */
export async function DELETE(_req: Request, ctx: RouteContext<"/api/forum/posts/[id]">) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return Response.json({ error: "Unknown post." }, { status: 404 });
  const [post] = await db.select().from(forumPosts).where(eq(forumPosts.id, id));
  if (!post) return Response.json({ error: "Unknown post." }, { status: 404 });

  const [user, solverId] = await Promise.all([getCurrentUser(), getSolverId()]);
  if (!canDeletePost(post, user, solverId)) return Response.json({ error: "You can only delete your own posts." }, { status: 403 });

  const [thread] = await db.select({ category: forumThreads.category }).from(forumThreads).where(eq(forumThreads.id, post.threadId));
  const [first] = await db
    .select({ id: forumPosts.id })
    .from(forumPosts)
    .where(eq(forumPosts.threadId, post.threadId))
    .orderBy(asc(forumPosts.createdAt), asc(forumPosts.id))
    .limit(1);

  if (first?.id === post.id) {
    await db.delete(forumThreads).where(eq(forumThreads.id, post.threadId)); // replies cascade
    return Response.json({ threadDeleted: true, category: thread?.category ?? null });
  }

  await db.delete(forumPosts).where(eq(forumPosts.id, id));
  await db
    .update(forumThreads)
    .set({
      replyCount: sql`greatest(${forumThreads.replyCount} - 1, 0)`,
      lastPostAt: sql`coalesce((select max("created_at") from "forum_posts" where "thread_id" = ${post.threadId}), ${forumThreads.createdAt})`,
    })
    .where(eq(forumThreads.id, post.threadId));
  return Response.json({ threadDeleted: false });
}
