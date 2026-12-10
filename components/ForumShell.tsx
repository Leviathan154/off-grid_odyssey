import Link from "next/link";
import { getAvatarPreset } from "@/lib/avatars";

export function ForumShell({ crumbs, children }: { crumbs: { href?: string; label: string }[]; children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-[1100px] px-3 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="font-typewriter text-xs uppercase tracking-[0.35em] text-paper/50">LLC Community Hub</p>
          <nav className="mt-1 flex flex-wrap items-center gap-2 font-classical text-2xl font-bold text-paper sm:text-3xl" aria-label="Breadcrumb">
            <Link href="/forum" className="hover:text-accent">Forum</Link>
            {crumbs.map((c) => (
              <span key={c.label} className="flex items-center gap-2">
                <span className="text-paper/30">/</span>
                {c.href ? <Link href={c.href} className="hover:text-accent">{c.label}</Link> : <span className="text-paper/85">{c.label}</span>}
              </span>
            ))}
          </nav>
        </div>
      </div>
      {children}
    </main>
  );
}

/** Renders post text with ||spoiler|| support. */
export function PostBody({ text }: { text: string }) {
  const parts = text.split(/(\|\|[\s\S]+?\|\|)/g);
  return (
    <div className="whitespace-pre-wrap break-words font-typewriter text-[15px] leading-relaxed">
      {parts.map((p, i) =>
        p.startsWith("||") && p.endsWith("||") && p.length > 4 ? (
          <span key={i} className="spoiler" tabIndex={0} title="Spoiler — hover to reveal">{p.slice(2, -2)}</span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </div>
  );
}

/** A detective's picture: their chosen preset, or a coloured initial until they pick one. */
export function Avatar({ name, avatar, size = 44 }: { name: string; avatar?: string | null; size?: number }) {
  const box = { width: size, height: size };
  const preset = getAvatarPreset(avatar);
  if (preset) {
    return (
      <span className="flex shrink-0 overflow-hidden rounded-sm border border-black/40 shadow" style={{ ...box, background: preset.bg }} role="img" aria-label={`${name}'s picture: ${preset.label}`}>
        <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden>{preset.glyph}</svg>
      </span>
    );
  }
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-sm border border-black/40 font-classical font-bold text-white shadow"
      style={{ ...box, fontSize: size * 0.4, background: `linear-gradient(135deg, hsl(${h} 45% 38%), hsl(${(h + 40) % 360} 50% 22%))` }}
      aria-hidden
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
