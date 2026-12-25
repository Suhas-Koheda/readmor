"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Shield,
  Trash2,
} from "lucide-react";
import { LANGUAGE_LABELS, WordRecord } from "@/lib/types";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AdminPage() {
  const [adminKey, setAdminKey] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [words, setWords] = useState<WordRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function loadWords() {
    setLoading(true);
    try {
      const res = await fetch("/api/words?limit=50");
      const data = await res.json();
      setWords(Array.isArray(data.words) ? data.words : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const saved = sessionStorage.getItem("readmor-admin-key");
    if (saved) {
      setAdminKey(saved);
      setUnlocked(true);
    }
    loadWords();
  }, []);

  function handleUnlock(e: FormEvent) {
    e.preventDefault();
    if (!adminKey.trim()) return;
    sessionStorage.setItem("readmor-admin-key", adminKey.trim());
    setUnlocked(true);
    setError(null);
  }

  async function handleKeepCommunity(word: WordRecord) {
    setBusyId(word.id);
    setError(null);
    setMessage(null);
    try {
      const nextSource = word.source === "community" ? "sarvam-ai" : "community";
      const res = await fetch("/api/admin/words", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": adminKey.trim(),
        },
        body: JSON.stringify({ id: word.id, source: nextSource }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update word.");
        return;
      }
      setWords((prev) =>
        prev.map((w) => (w.id === word.id ? { ...w, source: nextSource } : w))
      );
      setMessage(
        nextSource === "community"
          ? `Verified "${word.term}" as community meaning.`
          : `Reverted "${word.term}" to sarvam-ai.`
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(word: WordRecord) {
    if (!confirm(`Delete "${word.term}" from the dictionary?`)) return;
    setBusyId(word.id);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/words?id=${encodeURIComponent(word.id)}`, {
        method: "DELETE",
        headers: { "x-admin-key": adminKey.trim() },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to delete word.");
        return;
      }
      setWords((prev) => prev.filter((w) => w.id !== word.id));
      setMessage(`Deleted "${word.term}".`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
      <header className="mb-8 flex items-start justify-between gap-4 border-b border-paper-200 pb-6 dark:border-white/10">
        <div>
          <Link
            href="/"
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-ink-500 transition hover:text-accent-terracotta dark:text-paper-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to dictionary
          </Link>
          <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-accent-terracotta">
            <Shield className="h-3.5 w-3.5" />
            <span>Moderator Console</span>
          </div>
          <h1 className="font-serif text-3xl font-semibold text-ink-900 dark:text-paper-50 sm:text-4xl">
            ReadMor Admin
          </h1>
          <p className="mt-1.5 text-sm text-ink-500 dark:text-paper-300">
            Keep verified community meanings or remove noisy/incorrect entries.
          </p>
        </div>
        <ThemeToggle />
      </header>

      {!unlocked ? (
        <form
          onSubmit={handleUnlock}
          className="rounded-2xl border border-paper-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
        >
          <label className="block text-sm font-medium text-ink-900 dark:text-paper-50">
            Moderator Password (`ADMIN_PASSWORD`)
          </label>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              type="password"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="Enter admin password"
              className="flex-1 rounded-xl border border-paper-300 bg-paper-50 px-4 py-2.5 text-sm text-ink-900 focus:border-accent-terracotta focus:outline-none dark:border-white/15 dark:bg-white/5 dark:text-paper-50"
            />
            <button
              type="submit"
              className="rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-medium text-paper-50 transition hover:bg-accent-terracotta dark:bg-accent-terracotta"
            >
              Unlock
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          {error && (
            <p className="rounded-xl border border-accent-terracotta/30 bg-accent-terracotta/5 px-4 py-2.5 text-sm text-accent-terracotta">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-xl border border-accent-sage/30 bg-accent-sage/10 px-4 py-2.5 text-sm text-accent-sage">
              {message}
            </p>
          )}

          {loading ? (
            <div className="flex items-center gap-2 text-sm text-ink-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading entries...
            </div>
          ) : (
            <div className="space-y-6">
              {/* Summary Logs */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-paper-200 bg-white/85 p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="text-[11px] uppercase tracking-wider text-ink-500 dark:text-paper-300">
                    Entries
                  </p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-ink-900 dark:text-paper-50">
                    {words.length}
                  </p>
                </div>
                <div className="rounded-xl border border-paper-200 bg-white/85 p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="text-[11px] uppercase tracking-wider text-ink-500 dark:text-paper-300">
                    Total Lookups
                  </p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-ink-900 dark:text-paper-50">
                    {words.reduce((sum, w) => sum + (w.lookup_count || 0), 0)}
                  </p>
                </div>
                <div className="rounded-xl border border-paper-200 bg-white/85 p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="text-[11px] uppercase tracking-wider text-ink-500 dark:text-paper-300">
                    Community
                  </p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-accent-sage">
                    {words.filter((w) => w.source === "community").length}
                  </p>
                </div>
                <div className="rounded-xl border border-paper-200 bg-white/85 p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="text-[11px] uppercase tracking-wider text-ink-500 dark:text-paper-300">
                    Sarvam AI
                  </p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-accent-ochre">
                    {words.filter((w) => w.source === "sarvam-ai").length}
                  </p>
                </div>
              </div>

              {/* Entries */}
              <div className="space-y-3">
              {words.map((word) => (
                <div
                  key={word.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-paper-200 bg-white/85 p-4 dark:border-white/10 dark:bg-white/[0.04] sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif text-xl font-medium text-ink-900 dark:text-paper-50">
                        {word.script_text || word.term}
                      </span>
                      <span className="rounded-full bg-paper-100 px-2 py-0.5 text-[11px] font-medium text-ink-500 dark:bg-white/10 dark:text-paper-200">
                        {LANGUAGE_LABELS[word.language_code] ||
                          word.language_code.toUpperCase()}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          word.source === "community"
                            ? "bg-accent-sage/15 text-accent-sage"
                            : "bg-accent-ochre/15 text-accent-ochre"
                        }`}
                      >
                        {word.source}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-ink-700 dark:text-paper-200">
                      {word.short_meaning}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === word.id}
                      onClick={() => handleKeepCommunity(word)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-accent-sage/40 bg-accent-sage/10 px-3 py-1.5 text-xs font-medium text-accent-sage transition hover:bg-accent-sage/20 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {word.source === "community" ? "Kept" : "Keep"}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === word.id}
                      onClick={() => handleDelete(word)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-accent-terracotta/40 bg-accent-terracotta/10 px-3 py-1.5 text-xs font-medium text-accent-terracotta transition hover:bg-accent-terracotta/20 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              </div>

              {/* Activity Log */}
              <section className="rounded-2xl border border-paper-200 bg-white/85 p-5 dark:border-white/10 dark:bg-white/[0.04]">
                <h2 className="font-serif text-lg font-semibold text-ink-900 dark:text-paper-50">
                  Lookup &amp; Dictionary Logs
                </h2>
                <div className="mt-3 max-h-64 space-y-2 overflow-y-auto font-mono text-xs text-ink-700 dark:text-paper-200">
                  {words.map((word) => (
                    <div
                      key={`log-${word.id}`}
                      className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-200/70 pb-1.5 last:border-0 dark:border-white/10"
                    >
                      <span>
                        [{new Date(word.created_at).toLocaleString()}]{" "}
                        <strong>{word.term}</strong> ({word.language_code}) ·{" "}
                        {word.source}
                      </span>
                      <span className="text-ink-500 dark:text-paper-300">
                        {word.lookup_count} lookups
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
