import type { Metadata } from "next";
import AthenaChat from "@/components/AthenaChat";

export const metadata: Metadata = { title: "Athena" };

export default function AthenaPage() {
  return (
    <main className="mx-auto grid w-full max-w-[1200px] flex-1 gap-6 px-3 py-6 sm:px-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="self-start">
        <div className="paper relative rounded-sm p-5 shadow-[0_15px_35px_rgba(0,0,0,.5)]">
          <span className="tape -top-3 left-1/2 -translate-x-1/2" />
          <OwlSeal />
          <h1 className="mt-3 text-center font-classical text-3xl font-black tracking-[0.2em] text-ink">ATHENA</h1>
          <p className="text-center font-typewriter text-xs uppercase tracking-[0.25em] text-ink/55">Goddess of wisdom · your guide</p>
          <div className="mt-4 space-y-2 border-t border-dashed border-ink/30 pt-4 font-typewriter text-sm leading-relaxed text-ink/85">
            <p>Athena knows which leads you&apos;ve cracked and which are still open on your board.</p>
            <p>She offers <strong>hints, never answers</strong> — each time you ask, she nudges a little harder.</p>
            <p className="text-ink/60">Tip: tell her which clue you&apos;re on and what you&apos;ve already tried.</p>
          </div>
        </div>
      </aside>
      <AthenaChat />
    </main>
  );
}

function OwlSeal() {
  return (
    <svg viewBox="0 0 100 100" className="mx-auto h-24 w-24" aria-hidden>
      <circle cx="50" cy="50" r="46" fill="#1b2a33" stroke="#c9a24a" strokeWidth="3" />
      <circle cx="50" cy="50" r="39" fill="none" stroke="#c9a24a" strokeWidth="1" strokeDasharray="3 3" />
      <path d="M30 34 L38 42 Q50 36 62 42 L70 34 L68 52 Q68 74 50 78 Q32 74 32 52 Z" fill="#c9a24a" />
      <circle cx="41" cy="52" r="7" fill="#f1e7cf" /><circle cx="59" cy="52" r="7" fill="#f1e7cf" />
      <circle cx="41" cy="52" r="3.2" fill="#1b2a33" /><circle cx="59" cy="52" r="3.2" fill="#1b2a33" />
      <path d="M47 59 L50 65 L53 59 Z" fill="#8a6a22" />
      <path d="M38 68 Q50 74 62 68" stroke="#8a6a22" strokeWidth="1.5" fill="none" />
    </svg>
  );
}
