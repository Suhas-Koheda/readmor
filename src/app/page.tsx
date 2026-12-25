"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import {
  BookOpen,
  Database,
  Loader2,
  Map,
  PenTool,
  Search,
  Sparkles,
  Volume2,
} from "lucide-react";
import { LANGUAGE_LABELS, LookupResponse, WordRecord } from "@/lib/types";
import { DrawModal } from "@/components/DrawModal";
import { ThemeToggle } from "@/components/ThemeToggle";

const QUICK_PICKS = ["ప్రపంచం", "संगम", "கனவு"];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [selectedLang, setSelectedLang] = useState("");
  const [contextSentence, setContextSentence] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResponse | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [translateTarget, setTranslateTarget] = useState("hi");
  const [translatedMeaning, setTranslatedMeaning] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);

  const [recentWords, setRecentWords] = useState<WordRecord[]>([]);
  const [dbBackend, setDbBackend] = useState<string>("local");
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [drawOpen, setDrawOpen] = useState(false);

  async function fetchRecent() {
    try {
      const res = await fetch("/api/words?limit=12");
      if (!res.ok) return;
      const data = await res.json();
      setRecentWords(Array.isArray(data.words) ? data.words : []);
      if (data.backend) setDbBackend(String(data.backend));
    } finally {
      setLoadingRecent(false);
    }
  }

  useEffect(() => {
    fetchRecent();
  }, []);

  async function runLookup(termToSearch: string, langOverride?: string) {
    const cleaned = termToSearch.trim();
    if (!cleaned) return;

    setLoading(true);
    setError(null);
    setTranslatedMeaning(null);
    setAudioError(null);
    setQuery(cleaned);

    const langToSend = langOverride !== undefined ? langOverride : selectedLang;

    try {
      const res = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          term: cleaned,
          ...(langToSend ? { language_code: langToSend } : {}),
          ...(contextSentence.trim() ? { context_sentence: contextSentence.trim() } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong during lookup.");
        return;
      }
      setResult(data as LookupResponse);
      fetchRecent();
    } catch {
      setError("Network error while looking up the word.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    runLookup(query);
  }

  async function handlePlayAudio() {
    if (!result) return;
    setAudioLoading(true);
    setAudioError(null);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: result.word.script_text || result.word.term,
          language_code: result.word.language_code,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.audio_url) {
        setAudioError(data.error || "Pronunciation audio unavailable right now.");
        return;
      }
      const audio = new Audio(data.audio_url);
      await audio.play();
    } catch {
      setAudioError("Could not play pronunciation audio.");
    } finally {
      setAudioLoading(false);
    }
  }

  async function handleTranslate() {
    if (!result) return;
    setTranslating(true);
    setTranslatedMeaning(null);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: result.word.short_meaning,
          source_lang: "en",
          target_lang: translateTarget,
        }),
      });
      const data = await res.json();
      if (res.ok && data.translated_text) {
        setTranslatedMeaning(String(data.translated_text));
      } else {
        setTranslatedMeaning(data.error || "Translation unavailable.");
      }
    } catch {
      setTranslatedMeaning("Could not reach translation service.");
    } finally {
      setTranslating(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
      {/* Header */}
      <header className="mb-8 flex flex-col gap-4 border-b border-paper-200 pb-6 dark:border-white/10 sm:mb-10 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-accent-terracotta">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Sarvam AI Year-End Hackathon</span>
          </div>
          <h1 className="font-serif text-4xl font-semibold tracking-tight text-ink-900 dark:text-paper-50 sm:text-5xl">
            ReadMor
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-500 dark:text-paper-300 sm:text-base">
            A crowdsourced Indian language reader dictionary. Search any word
            you meet in a book — instant from community memory, powered by
            Sarvam AI when it&apos;s new.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:flex-nowrap">
          <Link
            href="/roadmap"
            className="inline-flex items-center gap-1.5 rounded-full border border-paper-300 bg-paper-100 px-3 py-1 text-xs font-medium text-ink-700 transition hover:border-accent-terracotta hover:text-accent-terracotta dark:border-white/15 dark:bg-white/5 dark:text-paper-200"
          >
            <Map className="h-3 w-3" />
            Roadmap
          </Link>
          <span className="rounded-full border border-paper-300 bg-paper-100 px-3 py-1 text-xs font-medium text-ink-700 dark:border-white/15 dark:bg-white/5 dark:text-paper-200">
            Store: {dbBackend}
          </span>
          <ThemeToggle />
        </div>
      </header>

      {/* Search Bar */}
      <section aria-label="Dictionary search" className="mb-8">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 rounded-2xl border border-paper-200 bg-white/80 p-3 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:flex-row sm:items-center"
        >
          <div className="flex flex-1 items-center gap-3 px-2">
            <Search className="h-5 w-5 shrink-0 text-ink-300 dark:text-paper-300/60" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type a word in Telugu, Hindi, Tamil, Kannada..."
              className="w-full bg-transparent py-2 font-serif text-lg text-ink-900 placeholder:font-sans placeholder:text-sm placeholder:text-ink-300 focus:outline-none dark:text-paper-50 dark:placeholder:text-paper-300/50"
              aria-label="Word to look up"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value)}
              aria-label="Language"
              title="Choose language so the AI understands your word accurately"
              className="rounded-xl border border-paper-300 bg-paper-50 px-2.5 py-2.5 text-xs font-medium text-ink-700 focus:border-accent-terracotta focus:outline-none dark:border-white/15 dark:bg-white/5 dark:text-paper-200"
            >
              <option value="">Auto-detect</option>
              {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                <option key={code} value={code} className="text-ink-900">
                  {label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setDrawOpen(true)}
              title="Draw a word using the handwriting canvas"
              className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 bg-paper-100 px-3 py-2.5 text-xs font-medium text-ink-700 transition hover:border-accent-terracotta hover:text-accent-terracotta dark:border-white/15 dark:bg-white/5 dark:text-paper-200"
            >
              <PenTool className="h-3.5 w-3.5" />
              <span>Draw</span>
            </button>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-medium text-paper-50 transition hover:bg-accent-terracotta disabled:cursor-not-allowed disabled:opacity-50 dark:bg-accent-terracotta dark:hover:bg-accent-terracotta/90 sm:flex-none"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Looking up
                </>
              ) : (
                "Look up"
              )}
            </button>
          </div>
        </form>

        <input
          type="text"
          value={contextSentence}
          onChange={(e) => setContextSentence(e.target.value)}
          placeholder="Optional: paste the sentence from your book for richer context..."
          className="mt-2.5 w-full rounded-xl border border-paper-200 bg-white/60 px-4 py-2 text-xs text-ink-700 placeholder:text-ink-300 focus:border-accent-terracotta focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-paper-200 dark:placeholder:text-paper-300/40"
          aria-label="Optional book sentence context"
        />

        {/* Quick picks */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-500 dark:text-paper-300">
          <span>Try:</span>
          {QUICK_PICKS.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => runLookup(word)}
              className="rounded-full border border-paper-200 bg-paper-100 px-3 py-1 font-serif text-ink-700 transition hover:border-accent-terracotta hover:text-accent-terracotta dark:border-white/15 dark:bg-white/5 dark:text-paper-200"
            >
              {word}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-3 rounded-xl border border-accent-terracotta/30 bg-accent-terracotta/5 px-4 py-2.5 text-sm text-accent-terracotta">
            {error}
          </p>
        )}
      </section>

      {/* Active Result Card */}
      {result && (
        <section
          aria-label="Lookup result"
          className="mb-12 rounded-2xl border border-paper-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-8"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {result.source === "db" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-sage/10 px-3 py-1 text-xs font-medium text-accent-sage">
                  <Database className="h-3.5 w-3.5" />
                  Cache hit · from community DB
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-terracotta/10 px-3 py-1 text-xs font-medium text-accent-terracotta">
                  <Sparkles className="h-3.5 w-3.5" />
                  Generated by Sarvam AI · saved to DB
                </span>
              )}
              <span className="rounded-full border border-paper-200 bg-paper-50 px-2.5 py-1 text-xs text-ink-500">
                {LANGUAGE_LABELS[result.word.language_code] ||
                  result.word.language_code.toUpperCase()}
              </span>
            </div>
            <span className="text-xs text-ink-500 dark:text-paper-300">
              Looked up {result.word.lookup_count}{" "}
              {result.word.lookup_count === 1 ? "time" : "times"}
            </span>
          </div>

          {result.notice && (
            <p className="mb-4 rounded-xl border border-accent-ochre/25 bg-accent-ochre/5 px-3.5 py-2 text-xs text-accent-ochre">
              {result.notice}
            </p>
          )}

          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl font-semibold text-ink-900 dark:text-paper-50 sm:text-4xl">
                {result.word.script_text || result.word.term}
              </h2>
              {result.word.transliteration && (
                <p className="mt-1 text-base italic text-ink-500 dark:text-paper-300">
                  {result.word.transliteration}
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={audioLoading}
              onClick={handlePlayAudio}
              title="Listen to pronunciation (Bulbul TTS)"
              className="rounded-full border border-paper-300 bg-paper-50 p-2.5 text-ink-700 transition hover:border-accent-terracotta hover:text-accent-terracotta disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-paper-200"
              aria-label="Play pronunciation"
            >
              {audioLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
          </div>

          {audioError && (
            <p className="mt-2 text-xs text-accent-terracotta">{audioError}</p>
          )}

          <p className="mt-5 border-l-2 border-accent-terracotta pl-4 font-serif text-lg text-ink-900 dark:text-paper-50">
            {result.word.short_meaning}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select
              value={translateTarget}
              onChange={(e) => setTranslateTarget(e.target.value)}
              aria-label="Translate meaning to language"
              className="rounded-lg border border-paper-200 bg-paper-50 px-2.5 py-1 text-xs text-ink-700 dark:border-white/15 dark:bg-white/5 dark:text-paper-200"
            >
              {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                <option key={code} value={code} className="text-ink-900">
                  {label}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={translating}
              onClick={handleTranslate}
              className="rounded-lg border border-paper-300 bg-paper-100 px-3 py-1 text-xs font-medium text-ink-700 transition hover:border-accent-terracotta hover:text-accent-terracotta disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-paper-200"
            >
              {translating ? "Translating..." : "Translate meaning"}
            </button>
            {translatedMeaning && (
              <span className="text-sm text-accent-sage">
                {translatedMeaning}
              </span>
            )}
          </div>

          {result.word.detailed_explanation && (
            <p className="mt-4 text-sm leading-relaxed text-ink-700 dark:text-paper-200 sm:text-base">
              {result.word.detailed_explanation}
            </p>
          )}

          {result.word.examples_json?.length > 0 && (
            <div className="mt-6 border-t border-paper-200 pt-5 dark:border-white/10">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-ink-500 dark:text-paper-300">
                In a sentence
              </h3>
              <ul className="space-y-3">
                {result.word.examples_json.map((ex, i) => (
                  <li
                    key={i}
                    className="rounded-xl bg-paper-50 p-3.5 text-sm text-ink-700 dark:bg-white/[0.04] dark:text-paper-200"
                  >
                    <p className="font-serif text-base text-ink-900 dark:text-paper-50">
                      {ex.sentence}
                    </p>
                    {ex.transliteration && (
                      <p className="mt-0.5 text-xs italic text-ink-500 dark:text-paper-300">
                        {ex.transliteration}
                      </p>
                    )}
                    <p className="mt-1 text-ink-700 dark:text-paper-200">{ex.translation}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Recently Discovered Feed */}
      <section aria-label="Recently discovered by readers">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-serif text-2xl font-semibold text-ink-900 dark:text-paper-50">
            Recently discovered by readers
          </h2>
          <span className="text-xs text-ink-500 dark:text-paper-300">
            {recentWords.length} saved
          </span>
        </div>

        {loadingRecent ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-24 animate-pulse rounded-xl border border-paper-200 bg-paper-100 dark:border-white/10 dark:bg-white/5"
              />
            ))}
          </div>
        ) : recentWords.length === 0 ? (
          <p className="rounded-xl border border-dashed border-paper-300 bg-paper-100/50 p-6 text-center text-sm text-ink-500 dark:border-white/15 dark:bg-white/[0.03] dark:text-paper-300">
            No words saved yet. Search a word above to seed the dictionary.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {recentWords.map((word) => (
              <button
                key={word.id}
                type="button"
                onClick={() => runLookup(word.term)}
                className="group rounded-xl border border-paper-200 bg-white/75 p-4 text-left transition hover:border-accent-terracotta/50 hover:bg-white hover:shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-accent-terracotta/50 dark:hover:bg-white/[0.07]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-serif text-xl font-medium text-ink-900 group-hover:text-accent-terracotta dark:text-paper-50">
                    {word.script_text || word.term}
                  </span>
                  <span className="rounded-full bg-paper-100 px-2 py-0.5 text-[11px] font-medium text-ink-500 dark:bg-white/10 dark:text-paper-200">
                    {LANGUAGE_LABELS[word.language_code] ||
                      word.language_code.toUpperCase()}
                  </span>
                </div>
                {word.transliteration && (
                  <p className="text-xs italic text-ink-500 dark:text-paper-300">
                    {word.transliteration}
                  </p>
                )}
                <p className="mt-2 line-clamp-2 text-sm text-ink-700 dark:text-paper-200">
                  {word.short_meaning}
                </p>
                <div className="mt-3 flex items-center justify-between text-[11px] text-ink-300 dark:text-paper-300/60">
                  <span>{word.source}</span>
                  <span>{word.lookup_count} lookups</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      <DrawModal
        open={drawOpen}
        onClose={() => setDrawOpen(false)}
        onSubmitText={(text) => runLookup(text)}
      />

      <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-paper-200 pt-5 text-xs text-ink-500 dark:border-white/10 dark:text-paper-300 sm:flex-row">
        <span>ReadMor · Sarvam AI Year-End Hackathon</span>
        <div className="flex items-center gap-4">
          <Link href="/how-it-works" className="hover:text-accent-terracotta">
            How it works
          </Link>
          <Link href="/roadmap" className="hover:text-accent-terracotta">
            Roadmap
          </Link>
          <Link href="/privacy" className="hover:text-accent-terracotta">
            Privacy
          </Link>
        </div>
      </footer>
    </main>
  );
}
