import "server-only";
import { connection } from "next/server";
import { count, desc, eq, getTableColumns, sql } from "drizzle-orm";
import { db } from "@/db";
import { forumPosts, forumThreads, users } from "@/db/schema";
import type { CurrentUser } from "@/lib/auth";

export async function getCategoryStats() {
  await connection();
  const rows = await db.select({ category: forumThreads.category, threads: count() }).from(forumThreads).groupBy(forumThreads.category);
  return new Map(rows.map((r) => [r.category, r.threads]));
}

export async function getRecentThreads(limit = 8) {
  await connection();
  return db.select().from(forumThreads).orderBy(desc(forumThreads.lastPostAt)).limit(limit);
}

export async function getThreadsInCategory(category: string) {
  await connection();
  return db
    .select({ ...getTableColumns(forumThreads), avatar: users.avatar })
    .from(forumThreads)
    .leftJoin(users, eq(users.id, forumThreads.userId))
    .where(eq(forumThreads.category, category))
    .orderBy(desc(forumThreads.lastPostAt))
    .limit(100);
}

export async function getThread(id: number) {
  await connection();
  const [thread] = await db.select().from(forumThreads).where(eq(forumThreads.id, id));
  if (!thread) return null;
  const posts = await db
    .select({ ...getTableColumns(forumPosts), avatar: users.avatar })
    .from(forumPosts)
    .leftJoin(users, eq(users.id, forumPosts.userId))
    .where(eq(forumPosts.threadId, id))
    .orderBy(forumPosts.createdAt, forumPosts.id);
  return { thread, posts };
}

export function timeAgo(d: Date) {
  const s = Math.max(1, Math.floor((Date.now() - d.getTime()) / 1000));
  const units: [number, string][] = [[31536000, "y"], [2592000, "mo"], [86400, "d"], [3600, "h"], [60, "m"]];
  for (const [n, u] of units) if (s >= n) return `${Math.floor(s / n)}${u} ago`;
  return "just now";
}

/** Publishers can delete their own posts (by account or by the browser that wrote them); admins can delete any. */
export function canDeletePost(
  post: { userId: number | null; solverId: string },
  user: CurrentUser | null,
  solverId: string | null,
) {
  if (user?.isAdmin) return true;
  if (user && post.userId === user.id) return true;
  return !!solverId && post.solverId === solverId;
}

export async function getProfile(username: string) {
  await connection();
  const [user] = await db
    .select({ id: users.id, username: users.username, isAdmin: users.isAdmin, bio: users.bio, avatar: users.avatar, createdAt: users.createdAt })
    .from(users)
    .where(sql`lower(${users.username}) = ${username.toLowerCase()}`);
  if (!user) return null;
  const [[threads], [posts], recent] = await Promise.all([
    db.select({ n: count() }).from(forumThreads).where(eq(forumThreads.userId, user.id)),
    db.select({ n: count() }).from(forumPosts).where(eq(forumPosts.userId, user.id)),
    db
      .select({ id: forumPosts.id, body: forumPosts.body, createdAt: forumPosts.createdAt, threadId: forumThreads.id, title: forumThreads.title })
      .from(forumPosts)
      .innerJoin(forumThreads, eq(forumThreads.id, forumPosts.threadId))
      .where(eq(forumPosts.userId, user.id))
      .orderBy(desc(forumPosts.createdAt))
      .limit(10),
  ]);
  return { user, threadCount: threads.n, postCount: posts.n, recent };
}
