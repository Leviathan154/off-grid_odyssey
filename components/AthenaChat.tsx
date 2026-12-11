"use client";

import { useEffect, useRef, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };

const GREETING: Msg = {
  role: "assistant",
  content: "A mechanical owl sits perched upon a tree, staring intently into your eyes.",
};
const SUGGESTIONS = ["Advanced Engineering Test","Advanced Engineering Test 2","Everything Is Connected"];
const STORAGE = "ogo_athena_chat";

export default function AthenaChat() {
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [resetting, setResetting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Only admins see the reset button. The server checks again, so hiding it is just tidiness.
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setIsAdmin(!!d?.user?.isAdmin))
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE) ?? "null");
      if (Array.isArray(saved) && saved.length) setMessages(saved);
    } catch {}
  }, []);

  useEffect(() => {
    if (!busy) {
      if (messages.length <= 1) localStorage.removeItem(STORAGE);
      else localStorage.setItem(STORAGE, JSON.stringify(messages.slice(-40)));
    }
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const history = [...messages, { role: "user" as const, content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch("/api/athena", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal,
        body: JSON.stringify({ messages: history.filter((m) => m !== GREETING) }),
      });
      if (!res.ok || !res.body) throw new Error();
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        if (ctrl.signal.aborted) return;
        setMessages([...history, { role: "assistant", content: acc }]);
      }
    } catch {
      if (ctrl.signal.aborted) return;
      setMessages([...history, { role: "assistant", content: "*The owl falls silent.* Something interrupted us — ask me again in a moment." }]);
    } finally {
      if (abortRef.current === ctrl) {
        abortRef.current = null;
        setBusy(false);
      }
    }
  }

  const hasHistory = messages.length > 1;

  function wipeChat() {
    abortRef.current?.abort();
    abortRef.current = null;
    setBusy(false);
    setInput("");
    setMessages([GREETING]);
    localStorage.removeItem(STORAGE);
  }

  function clearChat() {
    if (!hasHistory) return;
    if (!confirm("Clear this conversation with O.W.L.? This can't be undone.")) return;
    wipeChat();
  }

  /** Admin only: clears the chat AND forgets which O.W.L. lines this browser has unlocked. */
  async function resetProgress() {
    if (resetting) return;
    if (!confirm("Reset O.W.L. progress? Every unlocked O.W.L. line is forgotten and the chat is cleared. Board clues are kept.")) return;
    setResetting(true);
    try {
      const res = await fetch("/api/athena", { method: "DELETE" });
      if (!res.ok) throw new Error();
      wipeChat();
    } catch {
      alert("Couldn't reset O.W.L. progress. Are you still logged in as an admin?");
    } finally {
      setResetting(false);
    }
  }

  return (
    <section className="flex h-[calc(100vh-150px)] min-h-[480px] flex-col overflow-hidden rounded-sm border border-black/50 bg-black/25 shadow-[0_15px_35px_rgba(0,0,0,.5)]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <span className="font-typewriter text-xs uppercase tracking-[0.3em] text-paper/55">Secure channel · Olympus</span>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={resetProgress}
              disabled={resetting}
              title="Admin: forget unlocked O.W.L. lines and clear the chat, to test from scratch"
              className="flex items-center gap-1.5 rounded-sm border border-brass/50 px-3 py-1 font-typewriter text-xs uppercase tracking-widest text-brass/90 transition hover:border-brass hover:bg-brass/10 disabled:cursor-wait disabled:opacity-50"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9M2.5 2.5v2.5H5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {resetting ? "Resetting…" : "Reset progress"}
            </button>
          )}
          <button
            type="button"
            onClick={clearChat}
            disabled={!hasHistory}
            title="Erase the current chat history"
            className="flex items-center gap-1.5 rounded-sm border border-paper/20 px-3 py-1 font-typewriter text-xs uppercase tracking-widest text-paper/65 transition hover:border-red-400/70 hover:bg-red-500/10 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-paper/20 disabled:hover:bg-transparent disabled:hover:text-paper/65"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4M6.8 6.5v4.5M9.2 6.5v4.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Clear chat
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6" aria-live="polite">
        {messages.map((m, i) =>
          m.role === "assistant" ? (
            <div key={i} className="flex max-w-[85%] gap-3">
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brass bg-[#1b2a33] font-classical text-sm text-brass">A</span>
              <div className="paper whitespace-pre-wrap rounded-sm px-4 py-3 font-typewriter text-[15px] leading-relaxed shadow">
                {m.content ? <Rich text={m.content} /> : <span className="animate-pulse text-ink/50">Athena is considering…</span>}
              </div>
            </div>
          ) : (
            <div key={i} className="ml-auto max-w-[80%] whitespace-pre-wrap rounded-sm bg-accent/90 px-4 py-3 font-typewriter text-[15px] text-paper shadow">
              {m.content}
            </div>
          ),
        )}
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 pl-11">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} className="rounded-full border border-paper/25 px-3 py-1 font-typewriter text-sm text-paper/75 hover:border-brass hover:text-brass">
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-white/10 p-3">
        <input
          value={input} onChange={(e) => setInput(e.target.value)} maxLength={2000} disabled={busy}
          placeholder=""
          className="min-w-0 flex-1 rounded-sm border border-white/15 bg-black/30 px-3 py-2.5 font-typewriter text-paper placeholder:text-paper/35 focus:border-brass focus:outline-none"
        />
        <button disabled={busy || !input.trim()} className="rounded-sm bg-brass px-5 font-typewriter uppercase tracking-widest text-ink transition hover:brightness-110 disabled:opacity-40">
          Ask
        </button>
      </form>
    </section>
  );
}

/** Minimal *italic* / **bold** rendering for Athena's replies. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") && p.length > 4 ? <strong key={i}>{p.slice(2, -2)}</strong>
        : p.startsWith("*") && p.endsWith("*") && p.length > 2 ? <em key={i}>{p.slice(1, -1)}</em>
        : <span key={i}>{p}</span>,
      )}
    </>
  );
}
