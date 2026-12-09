"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AUTH_EVENT } from "@/components/AccountForms";

type Me = { username: string; isAdmin: boolean } | null;

function AccountLink({ pathname }: { pathname: string }) {
  const [me, setMe] = useState<Me | undefined>(undefined);
  useEffect(() => {
    let live = true;
    const load = () =>
      fetch("/api/auth/me", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => live && setMe(d.user ?? null))
        .catch(() => live && setMe(null));
    load();
    window.addEventListener(AUTH_EVENT, load);
    return () => { live = false; window.removeEventListener(AUTH_EVENT, load); };
  }, []);

  if (me === undefined) return <span className="w-16" aria-hidden />;
  const base = "shrink-0 rounded-sm border px-2.5 py-1 font-typewriter text-xs uppercase tracking-widest transition";
  if (!me)
    return (
      <Link href={`/login?next=${encodeURIComponent(pathname)}`} className={`${base} mt-1 border-paper/25 text-paper/70 hover:border-paper hover:text-paper`}>
        Log in
      </Link>
    );
  return (
    <Link href={`/u/${me.username}`} className={`${base} flex items-center gap-1.5 border-brass/50 text-paper/85 hover:border-brass hover:text-brass`} title="Your profile">
      <span className="max-w-[9rem] truncate normal-case tracking-normal">{me.username}</span>
      {me.isAdmin && <span className="rounded-sm bg-brass px-1 text-[9px] text-ink">admin</span>}
    </Link>
  );
}

const TABS = [
  { href: "/", label: "Investigation", match: (p: string) => p === "/" },
  { href: "/athena", label: "O.W.L.", match: (p: string) => p.startsWith("/athena") },
  { href: "/forum", label: "Forum", match: (p: string) => p.startsWith("/forum") },
];

export default function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-black/60 bg-desk-2/95 backdrop-blur shadow-[0_6px_20px_rgba(0,0,0,.45)] transition-colors duration-700">
      <div className="mx-auto flex max-w-[1500px] items-center gap-4 px-4 py-2 sm:px-6">
        <Link href="/" aria-label="LLC — Look a Little Closer — home" className="group flex shrink-0 items-center gap-2.5">
          <LlcMark />
          <span className="hidden flex-col leading-none md:flex">
            <span className="font-typewriter text-[11px] uppercase tracking-[0.25em] text-paper/60 group-hover:text-paper/90">look a</span>
            <span className="font-typewriter text-[11px] uppercase tracking-[0.25em] text-paper/60 group-hover:text-paper/90">little closer</span>
          </span>
        </Link>

        <nav aria-label="Main" className="mx-auto flex items-end gap-1 self-end sm:gap-2">
          {TABS.map((t) => {
            const active = t.match(pathname);
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`relative -mb-2 rounded-t-md px-3 pb-2.5 pt-2 font-typewriter text-sm uppercase tracking-[0.18em] transition sm:px-5 sm:text-[15px] ${
                  active
                    ? "paper text-ink shadow-[0_-3px_10px_rgba(0,0,0,.35)]"
                    : "bg-white/5 text-paper/70 hover:bg-white/10 hover:text-paper"
                }`}
              >
                {active && <span className="absolute inset-x-3 top-0 h-[3px] rounded-b bg-accent" />}
                {t.label}
              </Link>
            );
          })}
        </nav>

        <AccountLink pathname={pathname} />

        <Link href="/about" aria-label="About Off-Grid Odyssey" className="group flex shrink-0 items-center gap-2.5 text-right">
          <span className="hidden flex-col leading-[0.95] sm:flex">
            <span className="font-classical text-[13px] font-bold tracking-[0.32em] text-paper/90 group-hover:text-brass">OFF-GRID</span>
            <span className="font-classical text-[19px] font-black tracking-[0.14em] text-brass">ODYSSEY</span>
          </span>
          <OdysseyMark />
        </Link>
      </div>
    </header>
  );
}

function LlcMark() {
  return (
    <svg viewBox="0 0 64 64" className="h-12 w-12 drop-shadow-[0_2px_3px_rgba(0,0,0,.6)] transition group-hover:rotate-[-8deg]" aria-hidden>
      <line x1="45" y1="45" x2="60" y2="60" stroke="#6b4a2b" strokeWidth="7" strokeLinecap="round" />
      <line x1="45" y1="45" x2="51" y2="51" stroke="#c9a24a" strokeWidth="7" strokeLinecap="round" />
      <circle cx="28" cy="28" r="22" fill="#f1e7cf" stroke="#c9a24a" strokeWidth="4.5" />
      <circle cx="28" cy="28" r="17" fill="none" stroke="#241a12" strokeOpacity=".15" />
      <text x="28" y="34.5" textAnchor="middle" fontFamily="var(--font-typewriter)" fontSize="17" fill="#241a12" letterSpacing="1">LLC</text>
      <path d="M14 20a16 16 0 0 1 9-8" stroke="#fff" strokeOpacity=".8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function OdysseyMark() {
  return (
    <svg viewBox="0 0 64 64" className="h-12 w-12 drop-shadow-[0_2px_3px_rgba(0,0,0,.6)] transition group-hover:rotate-[20deg]" aria-hidden>
      <circle cx="32" cy="32" r="29" fill="#1b2a33" stroke="#c9a24a" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="23" fill="none" stroke="#c9a24a" strokeWidth="1" strokeDasharray="2 3" />
      <path d="M32 7 36 28 57 32 36 36 32 57 28 36 7 32 28 28Z" fill="#c9a24a" />
      <path d="M32 7 36 28 32 32ZM57 32 36 36 32 32ZM32 57 28 36 32 32ZM7 32 28 28 32 32Z" fill="#8a6a22" />
      <circle cx="32" cy="32" r="3" fill="#1b2a33" stroke="#f1e7cf" strokeWidth="1" />
    </svg>
  );
}
