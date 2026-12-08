import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About the Puzzle" };

const STEPS = [
  { n: "01", t: "Open the board", d: "The Investigation tab is your case board. Each glowing pin is an open lead — click it to read the file." },
  { n: "02", t: "Dig everywhere", d: "Answers live off this site: emails, company pages, profiles, documents, accounts. Follow every thread." },
  { n: "03", t: "Pin what you find", d: "Type your answer into the lead. If it fits, it's pinned to the map, the red string grows, and the next lead opens." },
  { n: "04", t: "Ask, share, flip", d: "Stuck? Athena gives hints, never answers. The Forum is where LLC compares notes. Finish Act I to unseal the sea." },
];

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-[1000px] px-4 py-10 sm:px-6">
      <section className="text-center">
        <p className="font-typewriter text-xs uppercase tracking-[0.4em] text-paper/50">An alternate reality game</p>
        <h1 className="mt-2 font-classical text-5xl font-black tracking-[0.12em] text-paper sm:text-6xl">
          OFF-GRID <span className="text-brass">ODYSSEY</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl font-typewriter text-lg leading-relaxed text-paper/75">
          A stolen project. An erased board of directors. A CEO who vanished on a journey home. You are LLC — and you were hired to look a little closer.
        </p>
      </section>

      <section className="paper relative mx-auto mt-10 max-w-3xl rotate-[-0.5deg] p-7 shadow-[0_20px_45px_rgba(0,0,0,.55)] sm:p-10">
        <span className="tape -top-3 left-10 rotate-[-5deg]" />
        <span className="tape -top-3 right-10 rotate-[4deg]" />
        <p className="font-typewriter text-xs uppercase tracking-[0.3em] text-ink/55">From: Dr. Ant · Subject: A job for LLC</p>
        <div className="mt-4 space-y-4 font-typewriter leading-relaxed text-ink/90">
          <p>To the detectives of LLC,</p>
          <p>
            My company has suffered a breach. A hacker organisation has made off with a set of project files that are of the
            utmost importance to us. I am told your group finds what others cannot.
          </p>
          <p>
            Recover the files and I will see that you are well compensated — and that the world hears the name LLC.
          </p>
          <p>Discretion is appreciated.</p>
          <p className="font-hand text-3xl">— Dr. Ant</p>
        </div>
        <span className="stamp absolute bottom-8 right-8 text-string">Case opened</span>
      </section>

      <section className="mt-14">
        <h2 className="mb-5 text-center font-classical text-2xl font-bold tracking-wider text-paper">How to play</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-sm border border-white/10 bg-black/25 p-5">
              <span className="font-classical text-3xl font-black text-accent">{s.n}</span>
              <h3 className="mt-1 font-typewriter text-lg text-paper">{s.t}</h3>
              <p className="mt-2 font-typewriter text-sm leading-relaxed text-paper/65">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14 grid gap-5 md:grid-cols-2">
        <div className="rounded-sm border border-white/10 bg-gradient-to-br from-[#3a2617] to-black/40 p-6">
          <p className="font-typewriter text-xs uppercase tracking-[0.3em] text-paper/50">Act I</p>
          <h3 className="font-classical text-2xl font-bold text-paper">Ithaca</h3>
          <p className="mt-2 font-typewriter text-sm leading-relaxed text-paper/70">
            Investigate the company that hired you. Its staff, its archives, its missing people — and the hackers who took
            Project Penelope. Nothing here is quite what it seems.
          </p>
        </div>
        <div className="rounded-sm border border-white/10 bg-gradient-to-br from-[#12303c] to-black/40 p-6">
          <p className="font-typewriter text-xs uppercase tracking-[0.3em] text-paper/50">Act II · Sealed</p>
          <h3 className="font-classical text-2xl font-bold text-paper">The Wine-Dark Sea</h3>
          <p className="mt-2 font-typewriter text-sm leading-relaxed text-paper/70">
            Unlocked when Act I is solved. Flip the board to a chart of the Mediterranean and follow a trail that echoes an
            ancient voyage home.
          </p>
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-3xl space-y-3">
        <h2 className="mb-3 text-center font-classical text-2xl font-bold tracking-wider text-paper">Questions</h2>
        {[
          ["Do I need an account?", "No. Your progress is saved to this browser automatically. Pick any handle when you post on the Forum."],
          ["Is it okay to search the real internet?", "Yes — that's the point. Just respect real people and real businesses; puzzles never require contacting anyone who isn't part of the game."],
          ["Can I post answers on the Forum?", "Please don't. Share nudges and theories, and hide anything revealing inside ||spoiler tags||."],
          ["What is LLC?", "Look a Little Closer — the group of internet detectives you play as. Welcome aboard."],
        ].map(([q, a]) => (
          <details key={q} className="group rounded-sm border border-white/10 bg-black/25 p-4">
            <summary className="cursor-pointer list-none font-typewriter text-paper group-open:text-accent">
              <span className="mr-2 inline-block transition group-open:rotate-90">›</span>{q}
            </summary>
            <p className="mt-2 pl-5 font-typewriter text-sm leading-relaxed text-paper/65">{a}</p>
          </details>
        ))}
      </section>

      <div className="mt-14 text-center">
        <Link href="/" className="inline-block rounded-sm bg-accent px-8 py-3 font-typewriter text-lg uppercase tracking-[0.2em] text-paper shadow-lg transition hover:brightness-110">
          Open the case board →
        </Link>
      </div>
    </main>
  );
}
