"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LIMITS } from "@/lib/forum";

const HANDLE_KEY = "ogo_handle";

function useHandle() {
  const [handle, setHandle] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage after mount
    setHandle(localStorage.getItem(HANDLE_KEY) ?? "");
  }, []);
  return [handle, (v: string) => { setHandle(v); localStorage.setItem(HANDLE_KEY, v); }] as const;
}

const field = "w-full rounded-sm border border-white/15 bg-black/30 px-3 py-2 font-typewriter text-paper placeholder:text-paper/35 focus:border-accent focus:outline-none";

export function NewThreadForm({ category }: { category: string }) {
  const router = useRouter();
  const [handle, setHandle] = useHandle();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="rounded-sm bg-accent px-5 py-2.5 font-typewriter uppercase tracking-widest text-paper shadow transition hover:brightness-110">
        + Start a discussion
      </button>
    );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const res = await fetch("/api/forum/threads", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, authorName: handle, title, body }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Couldn't post.");
    router.push(`/forum/t/${data.id}`);
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-sm border border-white/10 bg-black/25 p-4">
      <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
        <input className={field} placeholder="Your detective handle" value={handle} maxLength={LIMITS.name} onChange={(e) => setHandle(e.target.value)} required />
        <input className={field} placeholder="Thread title" value={title} maxLength={LIMITS.title} onChange={(e) => setTitle(e.target.value)} required />
      </div>
      <textarea className={`${field} min-h-32`} placeholder="What did you find? Use ||spoiler|| for anything that gives a clue away." value={body} maxLength={LIMITS.body} onChange={(e) => setBody(e.target.value)} required />
      <div className="flex items-center gap-3">
        <button disabled={busy} className="rounded-sm bg-accent px-5 py-2 font-typewriter uppercase tracking-widest text-paper disabled:opacity-50">{busy ? "Posting…" : "Post thread"}</button>
        <button type="button" onClick={() => setOpen(false)} className="font-typewriter text-sm text-paper/55 hover:text-paper">Cancel</button>
        {error && <span className="font-typewriter text-sm text-red-400">{error}</span>}
      </div>
    </form>
  );
}

export function ReplyForm({ threadId }: { threadId: number }) {
  const router = useRouter();
  const [handle, setHandle] = useHandle();
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const res = await fetch(`/api/forum/threads/${threadId}/posts`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ authorName: handle, body }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Couldn't post.");
    setBody("");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-sm border border-white/10 bg-black/25 p-4">
      <p className="font-typewriter text-xs uppercase tracking-[0.3em] text-paper/50">Add your notes</p>
      <input className={`${field} sm:max-w-[240px]`} placeholder="Your detective handle" value={handle} maxLength={LIMITS.name} onChange={(e) => setHandle(e.target.value)} required />
      <textarea className={`${field} min-h-28`} placeholder="Reply… (||spoiler|| hides text)" value={body} maxLength={LIMITS.body} onChange={(e) => setBody(e.target.value)} required />
      <div className="flex items-center gap-3">
        <button disabled={busy} className="rounded-sm bg-accent px-5 py-2 font-typewriter uppercase tracking-widest text-paper disabled:opacity-50">{busy ? "Posting…" : "Post reply"}</button>
        {error && <span className="font-typewriter text-sm text-red-400">{error}</span>}
      </div>
    </form>
  );
}
