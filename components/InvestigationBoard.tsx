"use client";

import { useEffect, useMemo, useState } from "react";
import { actClues, FINAL_ACT1_CLUE, isAvailable, type Act, type Clue } from "@/lib/clues";
import { ithacaMap, mediterraneanMap, type MapData } from "@/lib/map-data";
import ClueModal from "./ClueModal";

export type SolvedClue = { clueId: string; reveal: string; solvedAt: string };

function project(map: MapData, c: Clue): [number, number] {
  if (c.x !== undefined && c.y !== undefined) return [c.x, c.y];
  const λ = ((c.lon ?? 0) * Math.PI) / 180;
  const φ = ((c.lat ?? 0) * Math.PI) / 180;
  return [map.tx + map.scale * λ, map.ty - map.scale * Math.log(Math.tan(Math.PI / 4 + φ / 2))];
}

export default function InvestigationBoard({ initialSolved }: { initialSolved: SolvedClue[] }) {
  const [solved, setSolved] = useState<Map<string, SolvedClue>>(() => new Map(initialSolved.map((s) => [s.clueId, s])));
  const solvedIds = useMemo(() => new Set(solved.keys()), [solved]);
  const act2Unlocked = solvedIds.has(FINAL_ACT1_CLUE);
  const [act, setAct] = useState<Act>(act2Unlocked ? 2 : 1);
  const [openClue, setOpenClue] = useState<Clue | null>(null);
  const [justUnlocked, setJustUnlocked] = useState(false);

  // The whole site re-themes with the current act.
  useEffect(() => {
    const el = document.documentElement;
    el.dataset.act = String(act);
    return () => { el.dataset.act = "1"; };
  }, [act]);

  // Ensure a solver cookie exists on first visit.
  useEffect(() => { fetch("/api/progress").catch(() => {}); }, []);

  function onSolved(clue: Clue, reveal: string) {
    setSolved((prev) => new Map(prev).set(clue.id, { clueId: clue.id, reveal, solvedAt: new Date().toISOString() }));
    if (clue.id === FINAL_ACT1_CLUE) {
      setJustUnlocked(true);
      setTimeout(() => { setOpenClue(null); setAct(2); }, 2600);
    }
  }

  return (
    <main className="mx-auto w-full max-w-[1500px] px-3 pb-16 pt-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-typewriter text-xs uppercase tracking-[0.35em] text-paper/50">Case file № 0-G-O · Investigation</p>
          <h1 className="font-classical text-3xl font-bold tracking-wide text-paper sm:text-4xl">
            {act === 1 ? "Act I — Ithaca" : "Act II — The Wine-Dark Sea"}
          </h1>
        </div>
        <ActSwitch act={act} unlocked={act2Unlocked} onFlip={() => setAct(act === 1 ? 2 : 1)} />
      </div>

      {justUnlocked && act === 2 && (
        <div className="mb-4 rounded border border-brass/60 bg-brass/10 px-4 py-3 font-typewriter text-brass">
          The hackers&apos; truth is out. Odysseus is somewhere across the sea — the chart is unsealed.
        </div>
      )}

      <div className="flip-scene">
        <div className={`flip-card ${act === 2 ? "flipped" : ""}`}>
          <section className="flip-face" inert={act !== 1} aria-hidden={act !== 1}>
            <ActFace act={1} map={ithacaMap} solved={solved} solvedIds={solvedIds} onOpen={setOpenClue} />
          </section>
          <section className="flip-face back" inert={act !== 2} aria-hidden={act !== 2}>
            <div className={act2Unlocked ? "" : "opacity-80 grayscale"}>
              <ActFace act={2} map={mediterraneanMap} solved={solved} solvedIds={solvedIds} onOpen={setOpenClue} locked={!act2Unlocked} />
            </div>
          </section>
        </div>
      </div>

      {openClue && (
        <ClueModal
          clue={openClue}
          solved={solved.get(openClue.id)}
          finale={openClue.id === FINAL_ACT1_CLUE}
          onClose={() => setOpenClue(null)}
          onSolved={onSolved}
        />
      )}
    </main>
  );
}

function ActSwitch({ act, unlocked, onFlip }: { act: Act; unlocked: boolean; onFlip: () => void }) {
  return (
    <button
      onClick={onFlip}
      className="group flex items-center gap-3 rounded-full border border-paper/20 bg-black/30 py-1.5 pl-1.5 pr-5 text-left transition hover:border-accent/70 hover:bg-black/50"
      aria-label={`Flip to Act ${act === 1 ? "II" : "I"}`}
    >
      <span className="relative flex h-10 w-[84px] items-center rounded-full bg-black/40 p-1">
        <span className={`absolute top-1 h-8 w-[38px] rounded-full bg-accent shadow transition-all duration-500 ${act === 2 ? "left-[42px]" : "left-1"}`} />
        <span className={`relative z-10 w-[38px] text-center font-classical text-sm font-bold ${act === 1 ? "text-desk" : "text-paper/60"}`}>I</span>
        <span className={`relative z-10 w-[38px] text-center font-classical text-sm font-bold ${act === 2 ? "text-desk" : "text-paper/60"}`}>
          {unlocked ? "II" : <LockIcon />}
        </span>
      </span>
      <span className="font-typewriter text-sm leading-tight text-paper/80">
        Flip the board
        <span className="block text-[11px] uppercase tracking-widest text-paper/45">
          {unlocked ? `to Act ${act === 1 ? "II" : "I"}` : act === 1 ? "Act II sealed" : "back to Act I"}
        </span>
      </span>
    </button>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 16 16" className="mx-auto h-3.5 w-3.5" fill="currentColor" aria-label="locked">
      <path d="M4 7V5a4 4 0 1 1 8 0v2h1v8H3V7h1Zm2 0h4V5a2 2 0 1 0-4 0v2Z" />
    </svg>
  );
}

function ActFace({
  act, map, solved, solvedIds, onOpen, locked = false,
}: {
  act: Act; map: MapData; solved: Map<string, SolvedClue>; solvedIds: Set<string>; onOpen: (c: Clue) => void; locked?: boolean;
}) {
  const clues = actClues(act);
  const done = clues.filter((c) => solvedIds.has(c.id)).length;
  const visible = locked ? [] : clues.filter((c) => solvedIds.has(c.id) || isAvailable(c, solvedIds));
  const pts = visible.map((c) => project(map, c));

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* ── The cork board ── */}
      <div className="board-frame cork relative p-4 sm:p-7">
        <PushpinNote className="left-4 top-3 rotate-[-3deg]" text={act === 1 ? "WHO IS DR. ANT?" : "WHERE IS ODYSSEUS?"} />
        <div className="paper relative mx-auto mt-6 rotate-[0.4deg] p-2 shadow-[0_10px_25px_rgba(0,0,0,.5)]" style={{ maxWidth: act === 1 ? 900 : undefined }}>
          <span className="tape -left-6 -top-2 rotate-[-30deg]" />
          <span className="tape -right-6 -top-2 rotate-[30deg]" />
          <span className="tape -bottom-2 -left-6 rotate-[30deg]" />
          <span className="tape -bottom-2 -right-6 rotate-[-30deg]" />
          <div className="relative w-full overflow-hidden" style={{ aspectRatio: `${map.width} / ${map.height}` }}>
            <svg viewBox={`0 0 ${map.width} ${map.height}`} className="absolute inset-0 h-full w-full" aria-label={act === 1 ? "Map of Ithaca" : "Map of the Mediterranean Sea"}>
              <defs>
                <pattern id={`hatch-${act}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                  <line x1="0" y1="0" x2="0" y2="7" stroke="#6b4a2b" strokeOpacity=".16" strokeWidth="1.6" />
                </pattern>
                <filter id={`rough-${act}`}><feTurbulence baseFrequency=".04" numOctaves="2" /><feDisplacementMap in="SourceGraphic" scale="3" /></filter>
              </defs>
              <rect width="100%" height="100%" fill="var(--sea)" fillOpacity=".55" />
              {!locked && (
                <>
                  <path d={map.graticule} fill="none" stroke="var(--sea-ink)" strokeOpacity=".3" strokeWidth=".8" strokeDasharray="4 4" />
                  <path d={map.land} fill="#ecdcb6" stroke="#4a3320" strokeWidth="1.3" strokeLinejoin="round" filter={`url(#rough-${act})`} />
                  <path d={map.land} fill={`url(#hatch-${act})`} />
                  <Labels act={act} map={map} />
                  {pts.length > 1 && (
                    <polyline
                      points={pts.map((p) => p.join(",")).join(" ")}
                      fill="none" stroke="var(--string)" strokeWidth="2.4" strokeLinecap="round"
                      className="string-draw drop-shadow-[0_2px_1px_rgba(0,0,0,.35)]"
                      style={{ ["--len" as string]: 4000 }}
                    />
                  )}
                  <Compass x={map.width - 90} y={map.height - 100} />
                </>
              )}
            </svg>

            {!locked && visible.map((c, i) => {
              const [x, y] = pts[i];
              const isSolved = solvedIds.has(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => onOpen(c)}
                  className="group absolute -translate-x-1/2 -translate-y-full focus:outline-none"
                  style={{ left: `${(x / map.width) * 100}%`, top: `${(y / map.height) * 100}%` }}
                  aria-label={`${isSolved ? "Solved" : "Open lead"}: ${c.title}, ${c.place}`}
                >
                  <Pin solved={isSolved} />
                  <span className={`pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 font-typewriter text-[10px] shadow transition group-hover:scale-110 group-focus-visible:ring-2 sm:text-xs ${
                    isSolved ? "paper text-ink" : "bg-accent text-paper"
                  }`}>
                    {isSolved ? c.place : "? new lead"}
                  </span>
                </button>
              );
            })}

            {locked && <SealedOverlay />}
          </div>
        </div>
        <div className="mt-4 flex justify-between px-2 font-hand text-xl text-ink/80">
          <span className="rotate-[-1deg] rounded-sm bg-[#f7e98e] px-3 py-1 shadow">{act === 1 ? "Follow the paper trail." : "Retrace the voyage."}</span>
          <span className="rotate-[1.5deg] rounded-sm bg-[#cfe8f3] px-3 py-1 shadow">Look a little closer.</span>
        </div>
      </div>

      {/* ── Case file sidebar ── */}
      <aside className="paper lined relative self-start rounded-sm p-5 shadow-[0_15px_35px_rgba(0,0,0,.5)]">
        <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[-2deg]" />
        <p className="font-typewriter text-xs uppercase tracking-[0.3em] text-ink/60">Progress</p>
        <h2 className="font-classical text-xl font-bold">{act === 1 ? "The Ithaca File" : "The Voyage Log"}</h2>
        <div className="my-3 flex items-center gap-3">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink/15">
            <div className="h-full bg-string transition-all duration-700" style={{ width: `${(done / clues.length) * 100}%` }} />
          </div>
          <span className="font-typewriter text-sm">{done}/{clues.length}</span>
        </div>
        {locked ? (
          <p className="font-typewriter text-sm leading-relaxed text-ink/80">
            This chart is sealed. Solve the final clue of Act I — <em>The Hackers&apos; Truth</em> — and the sea will open.
          </p>
        ) : (
          <ol className="space-y-1.5 text-sm">
            {clues.map((c) => {
              const isSolved = solvedIds.has(c.id);
              const avail = isSolved || isAvailable(c, solvedIds);
              return (
                <li key={c.id}>
                  <button
                    disabled={!avail}
                    onClick={() => onOpen(c)}
                    className={`flex w-full items-baseline gap-2 text-left ${avail ? "hover:text-string" : "cursor-default"}`}
                  >
                    <span className="w-5 shrink-0 font-typewriter text-ink/50">{String(c.order).padStart(2, "0")}</span>
                    {isSolved ? (
                      <span className="font-typewriter line-through decoration-string/70 decoration-2">{c.title}</span>
                    ) : avail ? (
                      <span className="font-typewriter font-bold text-string">{c.title} ←</span>
                    ) : (
                      <span className="select-none rounded-sm bg-ink/80 px-1 font-typewriter text-transparent">{"█".repeat(Math.min(14, c.title.length))}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        )}
        {!locked && done > 0 && (
          <div className="mt-4 border-t border-dashed border-ink/30 pt-3">
            <p className="font-typewriter text-xs uppercase tracking-[0.25em] text-ink/60">Latest finding</p>
            <p className="mt-1 font-hand text-xl leading-snug">
              {[...solved.values()].filter((s) => clues.some((c) => c.id === s.clueId)).sort((a, b) => b.solvedAt.localeCompare(a.solvedAt))[0]?.reveal}
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}

function Pin({ solved }: { solved: boolean }) {
  return (
    <svg viewBox="0 0 40 52" className="h-9 w-7 drop-shadow-[2px_4px_2px_rgba(0,0,0,.45)] transition group-hover:-translate-y-1 sm:h-11 sm:w-9" aria-hidden>
      {!solved && <circle cx="20" cy="16" r="9" fill="none" stroke="var(--accent)" strokeWidth="3" className="pin-pulse" />}
      <line x1="20" y1="24" x2="20" y2="51" stroke="#888" strokeWidth="2.4" />
      <circle cx="20" cy="15" r="12" fill={solved ? "#b3261e" : "#d9a520"} stroke="rgba(0,0,0,.35)" strokeWidth="1.5" />
      <circle cx="16" cy="11" r="4" fill="#fff" fillOpacity=".55" />
    </svg>
  );
}

function PushpinNote({ text, className }: { text: string; className: string }) {
  return (
    <div className={`absolute z-10 rounded-sm bg-[#f7e98e] px-3 pb-1.5 pt-3 font-hand text-lg text-ink shadow-md sm:text-2xl ${className}`}>
      <span className="absolute left-1/2 top-0 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/3 rounded-full bg-[#2c6fb3] shadow" />
      {text}
    </div>
  );
}

function SealedOverlay() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[repeating-linear-gradient(45deg,rgba(0,0,0,.05)_0_12px,transparent_12px_24px)] text-center">
      <span className="stamp text-3xl text-ink sm:text-5xl">Sealed</span>
      <p className="max-w-sm font-typewriter text-sm text-ink/70">Act II · Mediterranean chart. Access granted on completion of Act I.</p>
    </div>
  );
}

function Labels({ act, map }: { act: Act; map: MapData }) {
  const style = "font-classical fill-[#5a3e26] tracking-[0.3em]";
  if (act === 1)
    return (
      <g className={style} fontSize="22" opacity=".75">
        <text x="560" y="40" textAnchor="middle" fontWeight={700}>ITHACA</text>
        <text x="120" y="420" textAnchor="middle" fontSize="18">KEFALONIA</text>
        <text x="830" y="640" textAnchor="middle" fontSize="16" fill="var(--sea-ink)" fontStyle="italic">Ionian Sea</text>
      </g>
    );
  const at = (lon: number, lat: number) => project(map, { lon, lat } as Clue);
  // [label, lon, lat, isLand]
  const L: [string, number, number, boolean?][] = [
    ["Mare Nostrum", 17.2, 34.3], ["Tyrrhenian Sea", 12.0, 39.9], ["Ionian Sea", 18.8, 37.2], ["Aegean", 25.1, 38.6],
    ["Libyan Sea", 25.0, 33.8], ["Adriatic", 15.4, 43.0], ["Balearic Sea", 3.3, 40.6], ["ACHAEA", 22.0, 39.8, true],
  ];
  return (
    <g className={style} opacity=".7">
      {L.map(([t, lon, lat, land]) => {
        const [x, y] = at(lon, lat);
        return (
          <text key={t} x={x} y={y} textAnchor="middle" fontSize={land ? 15 : 16} fontStyle={land ? undefined : "italic"} fill={land ? undefined : "var(--sea-ink)"}>
            {t}
          </text>
        );
      })}
    </g>
  );
}

function Compass({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity=".6">
      <circle r="38" fill="none" stroke="#5a3e26" strokeWidth="1" />
      <circle r="30" fill="none" stroke="#5a3e26" strokeWidth=".6" strokeDasharray="2 3" />
      <path d="M0 -40 6 -6 40 0 6 6 0 40 -6 6 -40 0 -6 -6Z" fill="#5a3e26" fillOpacity=".55" />
      <text y="-46" textAnchor="middle" fontSize="13" className="font-classical" fill="#5a3e26">N</text>
    </g>
  );
}
