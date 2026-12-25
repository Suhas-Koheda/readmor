"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Shield, Trash2 } from "lucide-react";
import { LANGUAGE_LABELS, WordRecord } from "@/lib/types";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Discussion } from "@/components/Discussion";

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
      void verify(saved);
    }
    loadWords();
  }, []);

  function handleUnlock(e: FormEvent) {
    e.preventDefault();
    if (!adminKey.trim()) return;
    void verify(adminKey.trim());
  }

  async function verify(key: string) {
    try {
      const response = await fetch("/api/admin/words", {
        headers: { "x-admin-key": key },
        cache: "no-store",
      });
      if (!response.ok) throw Error((await response.json()).error);
    } catch (e) {
      sessionStorage.removeItem("readmor-admin-key");
      setError(e instanceof Error ? e.message : "Sign in failed");
      return;
    }
    sessionStorage.setItem("readmor-admin-key", key);
    setAdminKey(key);
    setUnlocked(true);
    setError(null);
  }

  async function handleKeepCommunity(word: WordRecord) {
    setBusyId(word.id);
    setError(null);
    setMessage(null);
    try {
      const nextSource =
        word.source === "community" ? "sarvam-ai" : "community";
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
        prev.map((w) => (w.id === word.id ? { ...w, source: nextSource } : w)),
      );
      setMessage(
        nextSource === "community"
          ? `Verified "${word.term}" as community meaning.`
          : `Reverted "${word.term}" to sarvam-ai.`,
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
      const res = await fetch(
        `/api/admin/words?id=${encodeURIComponent(word.id)}`,
        {
          method: "DELETE",
          headers: { "x-admin-key": adminKey.trim() },
        },
      );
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
    <main className="mx-auto max-w-4xl px-6 py-10 sm:py-14">
      <header className="mb-8 flex items-start justify-between gap-4 border-b border-border pb-6">
        <div>
          <Link
            href="/"
            className="mb-2 inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-primary-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to dictionary
          </Link>
          <div className="eyebrow mb-1">
            <Shield className="h-3.5 w-3.5" />
            <span>Moderator Console</span>
          </div>
          <h1 className="font-heading text-3xl font-medium leading-none tracking-tight text-foreground sm:text-5xl">
            ReadMor Admin
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Keep verified community meanings or remove noisy/incorrect entries.
          </p>
        </div>
        <ThemeToggle />
      </header>

      {!unlocked ? (
        <form onSubmit={handleUnlock} className="card p-5 sm:p-6">
          {error && (
            <p role="alert" className="text-error">
              {error}
            </p>
          )}
          <label className="block text-sm font-medium text-foreground">
            Moderator Password
          </label>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              type="password"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="Enter admin password"
              className="field flex-1"
            />
            <button
              type="submit"
              className="btn-primary min-h-[50px] px-5 py-2.5 sm:min-h-[46px]"
            >
              Unlock
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          {error && (
            <p className="rounded-lg border border-error/40 bg-error/10 px-4 py-2.5 text-sm text-error">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-lg border border-success/40 bg-success/10 px-4 py-2.5 text-sm text-foreground">
              {message}
            </p>
          )}

          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading entries...
            </div>
          ) : (
            <div className="space-y-6">
              {/* Summary Logs */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-border bg-surface-container p-4">
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-subtle">
                    Entries
                  </p>
                  <p className="mt-1 font-heading text-2xl font-medium text-foreground">
                    {words.length}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-surface-container p-4">
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-subtle">
                    Total Lookups
                  </p>
                  <p className="mt-1 font-heading text-2xl font-medium text-foreground">
                    {words.reduce((sum, w) => sum + (w.lookup_count || 0), 0)}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-surface-container p-4">
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-subtle">
                    Community
                  </p>
                  <p className="mt-1 font-heading text-2xl font-medium text-foreground">
                    {words.filter((w) => w.source === "community").length}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-surface-container p-4">
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-subtle">
                    Sarvam AI
                  </p>
                  <p className="mt-1 font-heading text-2xl font-medium text-foreground">
                    {words.filter((w) => w.source === "sarvam-ai").length}
                  </p>
                </div>
              </div>

              {/* Entries */}
              <div className="space-y-3">
                {words.map((word) => (
                  <div
                    key={word.id}
                    className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface-container p-4 transition hover:border-primary/50 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="break-words font-heading text-xl font-medium leading-snug text-foreground">
                          {word.script_text || word.term}
                        </span>
                        <span className="badge-sm">
                          {LANGUAGE_LABELS[word.language_code] ||
                            word.language_code.toUpperCase()}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ${
                            word.source === "community"
                              ? "bg-success/15 text-foreground"
                              : "bg-warning/15 text-foreground"
                          }`}
                        >
                          {word.source}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {word.short_meaning}
                      </p>
                    </div>

                    <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
                      <button
                        type="button"
                        disabled={busyId === word.id}
                        onClick={() => handleKeepCommunity(word)}
                        className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-success/40 bg-success/10 px-3 py-2 text-xs font-medium text-foreground transition hover:bg-success/20 disabled:opacity-50 sm:min-h-0 sm:flex-none sm:py-1.5"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {word.source === "community" ? "Kept" : "Keep"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === word.id}
                        onClick={() => handleDelete(word)}
                        className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-error/40 bg-error/10 px-3 py-2 text-xs font-medium text-error transition hover:bg-error/20 disabled:opacity-50 sm:min-h-0 sm:flex-none sm:py-1.5"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Activity Log */}
              <section className="rounded-lg border border-border bg-surface-container p-4 sm:p-5">
                <h2 className="font-heading text-lg font-medium tracking-[-0.01em] text-foreground">
                  Lookup &amp; Dictionary Logs
                </h2>
                <div className="mt-3 max-h-64 space-y-2 overflow-y-auto font-mono text-xs text-muted-foreground">
                  {words.map((word) => (
                    <div
                      key={`log-${word.id}`}
                      className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-1.5 last:border-0"
                    >
                      <span>
                        [{new Date(word.created_at).toLocaleString()}]{" "}
                        <strong className="text-foreground">{word.term}</strong>{" "}
                        ({word.language_code}) · {word.source}
                      </span>
                      <span className="text-subtle">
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
      {unlocked && <Discussion topic="admin" adminKey={adminKey} />}
    </main>
  );
}
