"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AVATARS } from "@/lib/avatars";
import { Avatar } from "./ForumShell";

export const AUTH_EVENT = "ogo-auth-change";
const announce = () => window.dispatchEvent(new Event(AUTH_EVENT));

const field =
  "w-full rounded-sm border border-ink/25 bg-white/60 px-3 py-2.5 font-typewriter text-ink placeholder:text-ink/40 focus:border-accent focus:outline-none";

export function AuthForm({ next }: { next?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (mode === "signup" && password !== confirmPw) return setError("Passwords don't match.");
    setBusy(true);
    const res = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Something went wrong.");
    announce();
    const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : `/u/${data.username}`;
    router.push(dest);
    router.refresh();
  }

  const tab = (m: "login" | "signup", label: string) => (
    <button
      type="button"
      onClick={() => { setMode(m); setError(""); }}
      aria-pressed={mode === m}
      className={`flex-1 border-b-2 pb-2 font-typewriter text-sm uppercase tracking-[0.2em] transition ${
        mode === m ? "border-accent text-ink" : "border-transparent text-ink/45 hover:text-ink/75"
      }`}
    >
      {label}
    </button>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex gap-4">{tab("login", "Log in")}{tab("signup", "Register")}</div>
      <label className="block">
        <span className="mb-1 block font-typewriter text-xs uppercase tracking-widest text-ink/60">Username</span>
        <input className={field} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" maxLength={24} required />
        {mode === "signup" && <span className="mt-1 block font-typewriter text-[11px] text-ink/50">3–24 characters: letters, numbers, - and _. This is your public forum name.</span>}
      </label>
      <label className="block">
        <span className="mb-1 block font-typewriter text-xs uppercase tracking-widest text-ink/60">Password</span>
        <input
          className={field} type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "signup" ? 8 : undefined} maxLength={200} required
        />
      </label>
      {mode === "signup" && (
        <label className="block">
          <span className="mb-1 block font-typewriter text-xs uppercase tracking-widest text-ink/60">Confirm password</span>
          <input className={field} type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} autoComplete="new-password" minLength={8} maxLength={200} required />
        </label>
      )}
      {error && <p className="font-typewriter text-sm text-red-700" role="alert">{error}</p>}
      <button disabled={busy} className="w-full rounded-sm bg-accent py-2.5 font-typewriter uppercase tracking-widest text-paper shadow transition hover:brightness-110 disabled:opacity-50">
        {busy ? "One moment…" : mode === "login" ? "Log in" : "Create account"}
      </button>
      {mode === "signup" && (
        <p className="font-typewriter text-[11px] leading-relaxed text-ink/50">
          There&apos;s no email recovery, so keep your password somewhere safe.
        </p>
      )}
    </form>
  );
}

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/auth/logout", { method: "POST" });
        announce();
        router.push("/login");
        router.refresh();
      }}
      className="rounded-sm border border-paper/25 px-4 py-2 font-typewriter text-sm uppercase tracking-widest text-paper/75 hover:border-paper hover:text-paper disabled:opacity-50"
    >
      {busy ? "Logging out…" : "Log out"}
    </button>
  );
}

export function AvatarPicker({ initial, username }: { initial: string; username: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function choose(id: string) {
    if (busy || id === current) return;
    const previous = current;
    setCurrent(id);
    setBusy(true);
    setError("");
    const res = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ avatar: id }) });
    setBusy(false);
    if (!res.ok) {
      setCurrent(previous);
      return setError("Couldn't save that picture. Try again.");
    }
    router.refresh();
  }

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="block font-typewriter text-xs uppercase tracking-widest text-ink/50 hover:text-accent">
        {current ? "Change picture" : "+ Choose a picture"}
      </button>
    );

  return (
    <div className="space-y-2">
      <p className="font-typewriter text-xs uppercase tracking-widest text-ink/60">Choose your picture</p>
      <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Profile picture">
        <button type="button" role="radio" aria-checked={current === ""} aria-label="Initial only" onClick={() => choose("")} className={`rounded-sm p-0.5 ${current === "" ? "ring-2 ring-accent" : "hover:ring-2 hover:ring-ink/30"}`}>
          <Avatar name={username} size={44} />
        </button>
        {AVATARS.map((a) => (
          <button key={a.id} type="button" role="radio" aria-checked={current === a.id} aria-label={a.label} title={a.label} onClick={() => choose(a.id)} className={`rounded-sm p-0.5 ${current === a.id ? "ring-2 ring-accent" : "hover:ring-2 hover:ring-ink/30"}`}>
            <Avatar name={username} avatar={a.id} size={44} />
          </button>
        ))}
      </div>
      {error && <p className="font-typewriter text-xs text-accent">{error}</p>}
      <button type="button" onClick={() => setOpen(false)} className="font-typewriter text-xs text-ink/55 hover:text-ink">Done</button>
    </div>
  );
}

export function BioEditor({ initial }: { initial: string }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState(initial);
  const [busy, setBusy] = useState(false);

  if (!editing)
    return (
      <button onClick={() => setEditing(true)} className="font-typewriter text-xs uppercase tracking-widest text-ink/50 hover:text-accent">
        {initial ? "Edit bio" : "+ Add a bio"}
      </button>
    );

  return (
    <form
      className="space-y-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bio }) });
        setBusy(false);
        setEditing(false);
        router.refresh();
      }}
    >
      <textarea className={`${field} min-h-24 text-sm`} value={bio} maxLength={500} onChange={(e) => setBio(e.target.value)} placeholder="A few words about your detective work…" />
      <div className="flex gap-3">
        <button disabled={busy} className="rounded-sm bg-accent px-4 py-1.5 font-typewriter text-xs uppercase tracking-widest text-paper disabled:opacity-50">{busy ? "Saving…" : "Save"}</button>
        <button type="button" onClick={() => { setBio(initial); setEditing(false); }} className="font-typewriter text-xs text-ink/55 hover:text-ink">Cancel</button>
      </div>
    </form>
  );
}

export function AdminToggle({ userId, isAdmin }: { userId: number; isAdmin: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <span className="flex flex-wrap items-center gap-2">
      <button
        disabled={busy}
        onClick={async () => {
          if (!confirm(isAdmin ? "Remove admin rights from this user?" : "Give this user admin rights? They'll be able to delete any forum post.")) return;
          setBusy(true); setError("");
          const res = await fetch(`/api/admin/users/${userId}`, {
            method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isAdmin: !isAdmin }),
          });
          const data = await res.json().catch(() => ({}));
          setBusy(false);
          if (!res.ok) return setError(data.error ?? "Couldn't update.");
          router.refresh();
        }}
        className="rounded-sm border border-brass/60 px-3 py-1.5 font-typewriter text-xs uppercase tracking-widest text-ink transition hover:bg-brass/25 disabled:opacity-50"
      >
        {busy ? "Saving…" : isAdmin ? "Revoke admin" : "Make admin"}
      </button>
      {error && <span className="font-typewriter text-xs text-red-700">{error}</span>}
    </span>
  );
}
