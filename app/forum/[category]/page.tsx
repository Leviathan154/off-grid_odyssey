import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory } from "@/lib/forum";
import { getThreadsInCategory, timeAgo } from "@/lib/forum-data";
import { Avatar, ForumShell } from "@/components/ForumShell";
import { NewThreadForm } from "@/components/ForumForms";
import { getCurrentUser } from "@/lib/auth";

export default async function CategoryPage({ params }: PageProps<"/forum/[category]">) {
  const { category } = await params;
  const cat = getCategory(category);
  if (!cat) notFound();
  const [threads, user] = await Promise.all([getThreadsInCategory(cat.slug), getCurrentUser()]);

  return (
    <ForumShell crumbs={[{ label: cat.name }]}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-typewriter text-paper/65">{cat.blurb}</p>
      </div>
      <div className="mb-5"><NewThreadForm category={cat.slug} username={user?.username} /></div>
      <div className="overflow-hidden rounded-sm border border-white/10">
        <div className="hidden grid-cols-[minmax(0,1fr)_90px_120px] gap-4 bg-black/40 px-4 py-2 font-typewriter text-xs uppercase tracking-widest text-paper/45 sm:grid">
          <span>Topic</span><span className="text-center">Replies</span><span className="text-right">Last post</span>
        </div>
        {threads.length === 0 && <p className="bg-black/20 p-6 font-typewriter text-paper/55">Nothing here yet. Start the conversation.</p>}
        {threads.map((t, i) => (
          <Link key={t.id} href={`/forum/t/${t.id}`} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 transition hover:bg-white/10 sm:grid-cols-[minmax(0,1fr)_90px_120px] ${i % 2 ? "bg-black/15" : "bg-black/30"}`}>
            <span className="flex min-w-0 items-center gap-3">
              <Avatar name={t.authorName} avatar={t.avatar} />
              <span className="min-w-0">
                <span className="block truncate font-typewriter text-paper">{t.title}</span>
                <span className="font-typewriter text-xs text-paper/50">by {t.authorName} · {timeAgo(t.createdAt)}</span>
              </span>
            </span>
            <span className="text-center font-typewriter text-paper/70">{t.replyCount}</span>
            <span className="hidden text-right font-typewriter text-sm text-paper/55 sm:block">{timeAgo(t.lastPostAt)}</span>
          </Link>
        ))}
      </div>
    </ForumShell>
  );
}
