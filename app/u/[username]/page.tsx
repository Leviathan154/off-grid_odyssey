import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProfile, timeAgo } from "@/lib/forum-data";
import { getCurrentUser } from "@/lib/auth";
import { Avatar } from "@/components/ForumShell";
import { AdminToggle, AvatarPicker, BioEditor, LogoutButton } from "@/components/AccountForms";

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  return { title: decodeURIComponent((await params).username) };
}

export default async function ProfilePage({ params }: PageProps<"/u/[username]">) {
  const username = decodeURIComponent((await params).username);
  const [profile, me] = await Promise.all([getProfile(username), getCurrentUser()]);
  if (!profile) notFound();
  const { user, threadCount, postCount, recent } = profile;
  const isMe = me?.id === user.id;

  return (
    <main className="mx-auto grid w-full max-w-[1100px] gap-6 px-3 py-6 sm:px-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="self-start">
        <div className="paper relative rounded-sm p-5 shadow-[0_15px_35px_rgba(0,0,0,.5)]">
          <span className="tape -top-3 left-1/2 -translate-x-1/2" />
          <p className="font-typewriter text-[11px] uppercase tracking-[0.3em] text-ink/45">Detective profile</p>
          <div className="mt-3 flex items-center gap-3">
            <Avatar name={user.username} avatar={user.avatar} size={64} />
            <div className="min-w-0">
              <h1 className="break-all font-classical text-xl font-bold text-ink">{user.username}</h1>
              {user.isAdmin && (
                <span className="inline-block rounded-sm bg-brass px-1.5 font-typewriter text-[10px] uppercase tracking-wider text-ink">Admin</span>
              )}
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-2 border-y border-dashed border-ink/25 py-3 text-center font-typewriter">
            <div><dt className="text-[10px] uppercase tracking-wider text-ink/50">Threads</dt><dd className="text-lg text-ink">{threadCount}</dd></div>
            <div><dt className="text-[10px] uppercase tracking-wider text-ink/50">Posts</dt><dd className="text-lg text-ink">{postCount}</dd></div>
            <div><dt className="text-[10px] uppercase tracking-wider text-ink/50">Joined</dt><dd className="text-sm leading-7 text-ink">{user.createdAt.toLocaleDateString("en-US", { month: "short", year: "numeric" })}</dd></div>
          </dl>
          <div className="mt-4 space-y-3">
            {user.bio ? (
              <p className="whitespace-pre-wrap font-typewriter text-sm leading-relaxed text-ink/85">{user.bio}</p>
            ) : (
              !isMe && <p className="font-typewriter text-sm italic text-ink/45">No bio yet.</p>
            )}
            {isMe && <AvatarPicker initial={user.avatar} username={user.username} />}
            {isMe && <BioEditor initial={user.bio} />}
            {me?.isAdmin && !isMe && <AdminToggle userId={user.id} isAdmin={user.isAdmin} />}
          </div>
        </div>
        {isMe && (
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="font-typewriter text-xs text-paper/50">{user.isAdmin ? "You can delete any forum post." : "This is you."}</p>
            <LogoutButton />
          </div>
        )}
      </aside>

      <section>
        <h2 className="mb-3 font-typewriter text-xs uppercase tracking-[0.3em] text-paper/50">Recent posts</h2>
        {recent.length === 0 && <p className="rounded-sm border border-white/10 bg-black/20 p-6 font-typewriter text-paper/55">No forum posts yet.</p>}
        <div className="space-y-2">
          {recent.map((p) => (
            <Link key={p.id} href={`/forum/t/${p.threadId}`} className="block rounded-sm border border-white/10 bg-black/25 p-4 transition hover:border-accent/60 hover:bg-white/5">
              <p className="mb-1 flex flex-wrap justify-between gap-2 font-typewriter text-xs text-paper/45">
                <span className="truncate text-paper/80">{p.title}</span>
                <span>{timeAgo(p.createdAt)}</span>
              </p>
              <p className="line-clamp-2 font-typewriter text-sm text-paper/65">{p.body.replace(/\|\|[\s\S]+?\|\|/g, "▒▒▒▒")}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
