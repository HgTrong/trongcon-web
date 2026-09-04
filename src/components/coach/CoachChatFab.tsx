"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import { aiChat } from "@/lib/ai-api";
import type { ChatCitation } from "@/lib/ai-types";
import { useAuth } from "@/context/AuthProvider";
import { isPremium, isPTUser } from "@/lib/user-utils";

type Bubble = {
  role: "user" | "assistant";
  content: string;
  citations?: ChatCitation[];
};

function isAppSurface(pathname: string) {
  return (
    pathname.startsWith("/member") ||
    pathname.startsWith("/pt") ||
    pathname.startsWith("/coach") ||
    pathname.startsWith("/train") ||
    pathname.startsWith("/food-log") ||
    pathname.startsWith("/body-map") ||
    pathname.startsWith("/exercises") ||
    pathname.startsWith("/routines") ||
    pathname.startsWith("/workouts") ||
    pathname.startsWith("/tools") ||
    pathname.startsWith("/foods") ||
    pathname.startsWith("/meal-plans") ||
    pathname.startsWith("/my") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/articles")
  );
}

export default function CoachChatFab() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [threadId, setThreadId] = useState<number | null>(null);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [bubbles, open]);

  const canChat = Boolean(user && (isPremium(user) || isPTUser(user)));
  if (loading || !canChat || !isAppSurface(pathname)) return null;

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    setBusy(true);
    setError(null);
    setInput("");
    setBubbles((prev) => [...prev, { role: "user", content: text }]);
    try {
      const res = await aiChat({ message: text, thread_id: threadId ?? undefined });
      setThreadId(res.thread_id);
      setBubbles((prev) => [
        ...prev,
        { role: "assistant", content: res.reply, citations: res.citations },
      ]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Chat failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="coach-fab-root">
      {open ? (
        <div className="coach-fab-panel" role="dialog" aria-label="AI Coach chat">
          <div className="flex items-center justify-between border-b border-white/10 light:border-black/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="coach-fab-mini-orb" aria-hidden />
              <div>
                <p className="text-sm font-medium text-white light:text-zinc-900">AI Coach</p>
                <p className="text-[10px] uppercase tracking-wide text-zinc-500">Catalog grounded</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/coach" className="text-[10px] uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]">
                Full coach
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded px-2 py-1 text-zinc-500 hover:bg-white/5 light:hover:bg-black/5 hover:text-white light:hover:text-zinc-900"
                aria-label="Close chat"
              >
                ✕
              </button>
            </div>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto px-3 py-3">
            {bubbles.length === 0 ? (
              <p className="px-2 py-8 text-center text-xs text-zinc-600 light:text-zinc-500">
                Ask about exercises, foods, or your routines.
              </p>
            ) : (
              bubbles.map((b, i) => (
                <div
                  key={`${b.role}-${i}`}
                  className={`max-w-[92%] rounded-2xl px-3 py-2 text-sm ${
                    b.role === "user"
                      ? "ml-auto bg-[#da1f27]/25 text-white"
                      : "bg-white/6 light:bg-black/5 text-zinc-300 light:text-zinc-600"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{b.content}</p>
                  {b.citations && b.citations.length > 0 ? (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {b.citations.slice(0, 4).map((c) => (
                        <span
                          key={`${c.type}-${c.id}`}
                          className="rounded bg-black/40 light:bg-black/10 px-1 py-0.5 text-[9px] uppercase text-zinc-500"
                        >
                          {c.type} #{c.id}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))
            )}
            {busy ? (
              <div className="flex items-center gap-1.5 px-2 text-xs text-zinc-500">
                <span className="coach-ai-dot" />
                <span className="coach-ai-dot" style={{ animationDelay: "0.15s" }} />
                <span className="coach-ai-dot" style={{ animationDelay: "0.3s" }} />
                Thinking…
              </div>
            ) : null}
            {error ? <p className="px-2 text-xs text-[#ff8a90]">{error}</p> : null}
            <div ref={endRef} />
          </div>
          <form
            className="flex gap-2 border-t border-white/10 light:border-black/10 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask the coach…"
              className="min-w-0 flex-1 rounded-full border border-white/10 light:border-black/10 bg-black/50 light:bg-black/5 px-3 py-2 text-sm text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/50"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="rounded-full bg-[#da1f27] px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
            >
              ↑
            </button>
          </form>
        </div>
      ) : null}

      <button
        type="button"
        className="coach-fab-btn"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close AI Coach chat" : "Open AI Coach chat"}
      >
        <span className="coach-fab-btn-orb" aria-hidden />
        <span className="relative z-10 text-xs font-semibold tracking-wide">{open ? "Close" : "Coach"}</span>
      </button>
    </div>
  );
}
