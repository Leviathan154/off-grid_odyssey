import type { Metadata } from "next";
import Link from "next/link";
import { FORUM_CATEGORIES, getCategory } from "@/lib/forum";
import { getCategoryStats, getRecentThreads, timeAgo } from "@/lib/forum-data";
import { ForumShell } from "@/components/ForumShell";

export const metadata: Metadata = { title: "Forum" };

const ICONS: Record<string, string> = { general: "☕", "act-1": "🏛", "act-2": "⛵", theories: "🧵", help: "🦉" };

export default async function ForumHome() {
  const [stats, recent] = await Promise.all([getCategoryStats(), getRecentThreads()]);
  return (
    <ForumShell crumbs={[]}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="space-y-2">
          <h2 className="font-typewriter text-xs uppercase tracking-[0.3em] text-paper/50">Discussion boards</h2>
          {FORUM_CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/forum/${c.slug}`} className="group flex items-center gap-4 rounded-sm border border-white/10 bg-gradient-to-r from-white/[.06] to-transparent p-4 transition hover:border-accent/60 hover:from-white/[.1]">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-black/40 text-2xl" aria-hidden>{ICONS[c.slug]}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-classical text-lg font-bold text-paper group-hover:text-accent">{c.name}</span>
                <span className="block font-typewriter text-sm text-paper/55">{c.blurb}</span>
              </span>
              <span className="text-right font-typewriter text-sm text-paper/60">
                <span className="block text-lg text-paper">{stats.get(c.slug) ?? 0}</span>threads
              </span>
            </Link>
          ))}
        </section>
        <aside>
          <h2 className="mb-2 font-typewriter text-xs uppercase tracking-[0.3em] text-paper/50">Recent activity</h2>
          <div className="divide-y divide-white/10 rounded-sm border border-white/10 bg-black/25">
            {recent.length === 0 && <p className="p-4 font-typewriter text-sm text-paper/55">No threads yet. Be the first detective to post.</p>}
            {recent.map((t) => (
              <Link key={t.id} href={`/forum/t/${t.id}`} className="block p-3 hover:bg-white/5">
                <span className="block truncate font-typewriter text-paper">{t.title}</span>
                <span className="font-typewriter text-xs text-paper/50">
                  {getCategory(t.category)?.name} · {t.replyCount} replies · {timeAgo(t.lastPostAt)}
                </span>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </ForumShell>
  );
}
