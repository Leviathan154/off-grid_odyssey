import "server-only";
import { connection } from "next/server";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { forumPosts, forumThreads } from "@/db/schema";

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
  return db.select().from(forumThreads).where(eq(forumThreads.category, category)).orderBy(desc(forumThreads.lastPostAt)).limit(100);
}

export async function getThread(id: number) {
  await connection();
  const [thread] = await db.select().from(forumThreads).where(eq(forumThreads.id, id));
  if (!thread) return null;
  const posts = await db.select().from(forumPosts).where(eq(forumPosts.threadId, id)).orderBy(forumPosts.createdAt);
  return { thread, posts };
}

export function timeAgo(d: Date) {
  const s = Math.max(1, Math.floor((Date.now() - d.getTime()) / 1000));
  const units: [number, string][] = [[31536000, "y"], [2592000, "mo"], [86400, "d"], [3600, "h"], [60, "m"]];
  for (const [n, u] of units) if (s >= n) return `${Math.floor(s / n)}${u} ago`;
  return "just now";
}
