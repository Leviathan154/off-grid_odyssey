"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Clue } from "@/lib/clues";
import type { SolvedClue } from "./InvestigationBoard";

export default function ClueModal({
  clue, solved, finale, onClose, onSolved,
}: {
  clue: Clue; solved?: SolvedClue; finale: boolean; onClose: () => void; onSolved: (c: Clue, reveal: string) => void;
}) {
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "checking" | "wrong" | "error">("idle");
  const [message, setMessage] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    inputRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!answer.trim()) return;
    setStatus("checking");
    try {
      const res = await fetch("/api/clues", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clueId: clue.id, answer }),
      });
      const data = await res.json();
      if (!res.ok) { setStatus("error"); setMessage(data.error ?? "Something went wrong."); return; }
      if (data.correct) { setStatus("idle"); onSolved(clue, data.reveal); }
      else { setStatus("wrong"); setShakeKey((k) => k + 1); }
    } catch {
      setStatus("error"); setMessage("Couldn't reach the case server. Try again.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal aria-labelledby="clue-title">
      <div className="paper relative w-full max-w-lg rotate-[-0.6deg] p-6 shadow-2xl sm:p-8" onClick={(e) => e.stopPropagation()}>
        <span className="tape -top-3 left-8 rotate-[-4deg]" />
        <span className="tape -top-3 right-8 rotate-[5deg]" />
        <button onClick={onClose} className="absolute right-3 top-2 font-typewriter text-2xl text-ink/50 hover:text-ink" aria-label="Close">×</button>

        <p className="font-typewriter text-xs uppercase tracking-[0.3em] text-ink/55">
          Act {clue.act === 1 ? "I" : "II"} · Lead {String(clue.order).padStart(2, "0")} · {clue.place}
        </p>
        <h2 id="clue-title" className="mt-1 font-classical text-2xl font-bold text-ink">{clue.title}</h2>
        <p className="mt-3 font-typewriter leading-relaxed text-ink/85">{clue.teaser}</p>

        {solved ? (
          <div className="mt-5 border-t-2 border-dashed border-ink/25 pt-4">
            <span className="stamp stamp-in text-string">Solved</span>
            <p className="mt-3 font-hand text-2xl leading-snug text-ink">{solved.reveal}</p>
            {finale && (
              <p className="mt-4 font-typewriter text-sm text-string">Act I complete. Unsealing the Mediterranean chart…</p>
            )}
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6">
            <label htmlFor="answer" className="font-typewriter text-xs uppercase tracking-[0.25em] text-ink/60">Your answer</label>
            <div key={shakeKey} className={`mt-1 flex gap-2 ${status === "wrong" ? "shake" : ""}`}>
              <input
                id="answer" ref={inputRef} value={answer} maxLength={200} autoComplete="off" spellCheck={false}
                onChange={(e) => { setAnswer(e.target.value); if (status !== "checking") setStatus("idle"); }}
                className="min-w-0 flex-1 border-b-2 border-ink/50 bg-transparent px-1 py-2 font-typewriter text-lg text-ink placeholder:text-ink/30 focus:border-string focus:outline-none"
                placeholder="type what you found…"
              />
              <button disabled={status === "checking"} className="bg-ink px-5 font-typewriter uppercase tracking-widest text-paper transition hover:bg-string disabled:opacity-50">
                {status === "checking" ? "…" : "Pin it"}
              </button>
            </div>
            <p className="mt-2 h-5 font-typewriter text-sm" aria-live="polite">
              {status === "wrong" && <span className="text-string">That doesn&apos;t fit. Look a little closer.</span>}
              {status === "error" && <span className="text-string">{message}</span>}
            </p>
            <p className="mt-3 font-typewriter text-xs text-ink/55">
              Stuck? Ask <Link href="/athena" className="underline hover:text-string">Athena</Link> for a nudge, or compare notes on the <Link href="/forum" className="underline hover:text-string">Forum</Link>.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
