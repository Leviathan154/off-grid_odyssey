import { notFound } from "next/navigation";
import { getCategory } from "@/lib/forum";
import { getThread, timeAgo } from "@/lib/forum-data";
import { Avatar, ForumShell, PostBody } from "@/components/ForumShell";
import { ReplyForm } from "@/components/ForumForms";

export default async function ThreadPage({ params }: PageProps<"/forum/t/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const data = await getThread(id);
  if (!data) notFound();
  const { thread, posts } = data;
  const cat = getCategory(thread.category);

  return (
    <ForumShell crumbs={[{ href: `/forum/${thread.category}`, label: cat?.name ?? "Board" }, { label: "Thread" }]}>
      <h1 className="mb-4 font-classical text-2xl font-bold text-paper">{thread.title}</h1>
      <div className="mb-6 space-y-3">
        {posts.map((p, i) => (
          <article key={p.id} className="flex gap-4 rounded-sm border border-white/10 bg-black/25 p-4">
            <div className="flex w-24 shrink-0 flex-col items-center gap-1 text-center">
              <Avatar name={p.authorName} />
              <span className="break-all font-typewriter text-xs text-paper/80">{p.authorName}</span>
              {p.solverId === thread.solverId && <span className="rounded-sm bg-accent/80 px-1.5 font-typewriter text-[10px] uppercase tracking-wider text-paper">OP</span>}
            </div>
            <div className="min-w-0 flex-1">
              <p className="mb-2 font-typewriter text-xs text-paper/45">#{i + 1} · {timeAgo(p.createdAt)}</p>
              <div className="text-paper/90"><PostBody text={p.body} /></div>
            </div>
          </article>
        ))}
      </div>
      <ReplyForm threadId={thread.id} />
    </ForumShell>
  );
}
