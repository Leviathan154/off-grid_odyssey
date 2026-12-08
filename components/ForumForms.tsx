"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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

function PostingAs({ username }: { username: string }) {
  return (
    <p className="flex items-center rounded-sm border border-white/10 bg-black/20 px-3 py-2 font-typewriter text-sm text-paper/60">
      Posting as&nbsp;<Link href={`/u/${username}`} className="text-brass hover:underline">{username}</Link>
    </p>
  );
}

function HandleInput({ value, onChange, className = "" }: { value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <div className={className}>
      <input className={field} placeholder="Your detective handle" value={value} maxLength={LIMITS.name} onChange={(e) => onChange(e.target.value)} required />
      <p className="mt-1 font-typewriter text-[11px] text-paper/40">
        or <Link href="/login" className="text-paper/70 underline hover:text-paper">log in</Link> to post under your profile
      </p>
    </div>
  );
}

const field = "w-full rounded-sm border border-white/15 bg-black/30 px-3 py-2 font-typewriter text-paper placeholder:text-paper/35 focus:border-accent focus:outline-none";

export function NewThreadForm({ category, username }: { category: string; username?: string | null }) {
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
        {username ? <PostingAs username={username} /> : <HandleInput value={handle} onChange={setHandle} />}
        <input className={`${field} self-start`} placeholder="Thread title" value={title} maxLength={LIMITS.title} onChange={(e) => setTitle(e.target.value)} required />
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

export function ReplyForm({ threadId, username }: { threadId: number; username?: string | null }) {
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
      {username ? <div className="sm:max-w-xs"><PostingAs username={username} /></div> : <HandleInput value={handle} onChange={setHandle} className="sm:max-w-[280px]" />}
      <textarea className={`${field} min-h-28`} placeholder="Reply… (||spoiler|| hides text)" value={body} maxLength={LIMITS.body} onChange={(e) => setBody(e.target.value)} required />
      <div className="flex items-center gap-3">
        <button disabled={busy} className="rounded-sm bg-accent px-5 py-2 font-typewriter uppercase tracking-widest text-paper disabled:opacity-50">{busy ? "Posting…" : "Post reply"}</button>
        {error && <span className="font-typewriter text-sm text-red-400">{error}</span>}
      </div>
    </form>
  );
}

export function DeletePostButton({ postId, isOpening, asAdmin }: { postId: number; isOpening: boolean; asAdmin: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    const what = isOpening ? "this whole thread, including every reply" : "this post";
    if (!confirm(`Delete ${what}? This can't be undone.`)) return;
    setBusy(true); setError("");
    const res = await fetch(`/api/forum/posts/${postId}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Couldn't delete.");
    if (data.threadDeleted) router.push(data.category ? `/forum/${data.category}` : "/forum");
    router.refresh();
  }

  return (
    <span className="flex items-center gap-2">
      {error && <span className="font-typewriter text-xs text-red-400">{error}</span>}
      <button
        onClick={remove}
        disabled={busy}
        title={asAdmin ? "Delete as admin" : "Delete your post"}
        className="rounded-sm border border-red-400/30 px-2 py-0.5 font-typewriter text-[11px] uppercase tracking-wider text-red-300/80 transition hover:border-red-400 hover:bg-red-500/15 hover:text-red-200 disabled:opacity-50"
      >
        {busy ? "Deleting…" : isOpening ? "Delete thread" : "Delete"}
        {asAdmin && <span className="ml-1 text-[9px] text-brass">· admin</span>}
      </button>
    </span>
  );
}
