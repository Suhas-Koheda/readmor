"use client";

import { useEffect, useRef, useState, FormEvent } from "react";
import Link from "next/link";
import {
  Database,
  Loader2,
  ArrowRight,
  History,
  PenTool,
  Search,
  Sparkles,
  Volume2,
} from "lucide-react";
import { LANGUAGE_LABELS, LookupResponse, WordRecord } from "@/lib/types";
import { DrawModal } from "@/components/DrawModal";
import { ReaderHeader, DictionaryIntro, Tool } from "@/components/ReaderHeader";

import { MeaningLanguage, RecentWord } from "@/components/WordLanguages";
import { MeaningReview } from "@/components/MeaningReview";
import { Reader } from "@/components/Reader";
import { Shelf, SaveWord } from "@/components/Shelf";
import { Discussion } from "@/components/Discussion";

const QUICK_PICKS = ["ప్రపంచం", "संगम", "கனவு"];

export default function HomePage() {
  const [tool, setTool] = useState<Tool>("dictionary");
  const request = useRef(0);
  const opened = useRef(false);
  const [query, setQuery] = useState("");
  const [selectedLang, setSelectedLang] = useState("");
  const [discussionVersion, refreshDiscussion] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResponse | null>(null);
  const [audioLoading, setAudioLoading] = useState<number | null>(null);
  const [tone, setTone] = useState("natural");
  const playback = useRef<{
    controller: AbortController;
    audio?: HTMLAudioElement;
  } | null>(null);
  function stopAudio() {
    playback.current?.controller.abort();
    playback.current?.audio?.pause();
    if (playback.current && "speechSynthesis" in window)
      speechSynthesis.cancel();
    playback.current = null;
  }
  useEffect(() => () => stopAudio(), []);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [translateTarget, setTranslateTarget] = useState("hi");
  const [translatedMeaning, setTranslatedMeaning] = useState<string | null>(
    null,
  );
  const [translating, setTranslating] = useState(false);

  const [recentWords, setRecentWords] = useState<WordRecord[][]>([]);

  const [loadingRecent, setLoadingRecent] = useState(true);
  const [drawOpen, setDrawOpen] = useState(false);

  async function fetchRecent() {
    try {
      const res = await fetch("/api/words?limit=12&grouped=1");
      if (!res.ok) return;
      const data = await res.json();
      setRecentWords(Array.isArray(data.groups) ? data.groups : []);
    } finally {
      setLoadingRecent(false);
    }
  }

  useEffect(() => {
    fetchRecent();
    function checkShared() {
      if (location.hash.startsWith("#list=")) setTool("shelf");
    }
    checkShared();
    window.addEventListener("hashchange", checkShared);
    const q = new URLSearchParams(location.search).get("q");
    if (q && !opened.current) {
      opened.current = true;
      void runLookup(q.slice(0, 120), "");
    }
    return () => window.removeEventListener("hashchange", checkShared);
  }, []);

  function openWordInstantly(word: WordRecord) {
    setError(null);
    setTranslatedMeaning(null);
    stopAudio();
    setAudioLoading(null);
    setAudioError(null);
    request.current++;
    setLoading(false);
    setTranslating(false);
    setSelectedLang(word.language_code);
    setQuery(word.term);
    setTool("dictionary");
    setResult({
      source: "db",
      word: { ...word, lookup_count: word.lookup_count + 1 },
    });
    window.scrollTo({ top: 0, behavior: "auto" });
    // Sync lookup count in background without blocking the UI
    fetch("/api/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        term: word.term,
        language_code: word.language_code,
      }),
    })
      .then(() => fetchRecent())
      .catch(() => {});
  }

  async function runLookup(
    termToSearch: string,
    langOverride?: string,
    switching = false,
  ) {
    const cleaned = termToSearch.trim();
    if (!cleaned) return;

    setTool("dictionary");
    const id = ++request.current;
    if (!switching) setResult(null);
    setTranslating(false);
    setLoading(true);
    setError(null);
    setTranslatedMeaning(null);
    stopAudio();
    setAudioLoading(null);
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
        }),
      });
      const data = await res.json();
      if (id !== request.current) return;
      if (!res.ok) {
        setError(data.error || "Something went wrong during lookup.");
        return;
      }
      setResult(data as LookupResponse);
      if (switching) setSelectedLang(data.word.language_code);
      if (!switching)
        requestAnimationFrame(() =>
          document
            .getElementById("definition")
            ?.scrollIntoView({ block: "nearest" }),
        );
      fetchRecent();
    } catch {
      if (id === request.current)
        setError("Network error while looking up the word.");
    } finally {
      if (id === request.current) setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    runLookup(query);
  }

  async function handlePlayAudio(index = -1) {
    if (!result) return;
    stopAudio();
    const controller = new AbortController();
    playback.current = { controller };
    const word = result.word;
    const text =
      index < 0
        ? word.script_text || word.term
        : word.examples_json[index].sentence;
    setAudioLoading(index);
    setAudioError(null);
    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          language_code: word.language_code,
          mode: index < 0 ? "word" : "example",
          tone,
        }),
      });
      const data = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok || !data.audio_url) throw Error();
      if (index >= 0 && tone !== "natural" && !data.narrated)
        setAudioError("Using the standard voice for this example.");
      const audio = new Audio(data.audio_url);
      playback.current = { controller, audio };
      await audio.play();
    } catch {
      if (controller.signal.aborted) return;
      if ("speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang =
          (word.language_code === "od" ? "or" : word.language_code) + "-IN";
        utterance.onerror = () => {
          if (!controller.signal.aborted)
            setAudioError("No compatible voice available.");
        };
        setAudioError("Using your device’s voice.");
        speechSynthesis.speak(utterance);
      } else setAudioError("Could not play audio.");
    } finally {
      if (!controller.signal.aborted) setAudioLoading(null);
    }
  }

  async function handleTranslate() {
    if (!result) return;
    const id = request.current;
    setTranslating(true);
    setTranslatedMeaning(null);
    try {
      const lines = [
        result.word.short_meaning,
        ...result.word.examples_json
          .map((ex) => ex.translation)
          .filter(Boolean),
      ];
      const translations = await Promise.all(
        lines.map(async (text) => {
          const res = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text,
              source_lang: "en",
              target_lang: translateTarget,
            }),
          });
          const data = await res.json();
          if (!res.ok || !data.translated_text) throw Error();
          return data.translated_text;
        }),
      );
      if (id === request.current) setTranslatedMeaning(translations.join("\n"));
    } catch {
      if (id === request.current)
        setTranslatedMeaning("Translation unavailable. Try again later.");
    } finally {
      if (id === request.current) setTranslating(false);
    }
  }
  function openSelection(term: string, lang: string) {
    setSelectedLang(lang);
    void runLookup(term, lang);
  }

  function chooseTool(next: Tool) {
    stopAudio();
    setAudioLoading(null);
    if (next === "dictionary" && tool === "dictionary") {
      request.current++;
      setResult(null);
      setQuery("");
      setSelectedLang("");
      setError(null);
      setLoading(false);
      setTranslating(false);
    }
    setTool(next);
  }
  return (
    <>
      <ReaderHeader active={tool} select={chooseTool} />
      <main className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="tool-pane" hidden={tool !== "page"}>
          <Reader
            active={tool === "page"}
            onLanguage={setSelectedLang}
            lang={selectedLang}
            lookup={(term) => openSelection(term, selectedLang)}
          />
        </div>
        <div className="tool-pane" hidden={tool !== "shelf"}>
          <Shelf lookup={openSelection} />
        </div>
        <div className="tool-pane" hidden={tool !== "board"}>
          <Discussion topic="board" />
        </div>
        <div hidden={tool !== "dictionary"} className="dictionary-pane">
          {!result && !loading && <DictionaryIntro />}
          <section
            aria-label="Dictionary search"
            className={
              "mx-auto max-w-3xl " + (result || loading ? "pt-8 mb-6" : "mb-14")
            }
          >
            <form
              onSubmit={handleSubmit}
              className="lookup-bar flex flex-col gap-2 p-3 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3 px-2">
                <Search className="h-5 w-5 shrink-0 text-subtle" />
                <input
                  type="text"
                  maxLength={120}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a word in any script…"
                  className="w-full min-w-0 bg-transparent py-2.5 text-base text-foreground placeholder:text-subtle focus:outline-none sm:text-lg"
                  aria-label="Word to look up"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <select
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(e.target.value)}
                  aria-label="Language"
                  title="Choose language so the AI understands your word accurately"
                  className="field h-11 w-auto text-sm"
                >
                  <option value="">Auto-detect</option>
                  {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                    <option key={code} value={code}>
                      {label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setDrawOpen(true)}
                  title="Draw a word using the handwriting canvas"
                  className="chip h-11 px-2 text-sm hover:bg-surface-low"
                >
                  <PenTool className="h-3.5 w-3.5" />
                  <span>Draw</span>
                </button>
                <button
                  type="submit"
                  disabled={loading || !query.trim()}
                  className="btn-primary h-11 flex-1 px-3 py-0 text-sm sm:flex-none"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Looking up
                    </>
                  ) : (
                    <>
                      Look up <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Quick picks */}
            {!result && !loading && (
              <div className="mt-5 flex justify-center flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="text-[11px] font-medium uppercase tracking-[0.15em] text-subtle">
                  Try
                </span>
                {QUICK_PICKS.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => openSelection(word, "")}
                    className="inline-flex min-h-10 items-center rounded-full border border-border bg-surface px-3 text-sm text-foreground transition hover:border-primary hover:text-primary-muted sm:min-h-0 sm:py-1"
                  >
                    {word}
                  </button>
                ))}
              </div>
            )}

            {error && (
              <p className="mt-3 rounded-lg border border-error/40 bg-error/10 px-4 py-2.5 text-sm text-error">
                {error}
              </p>
            )}
          </section>

          {loading && !result && (
            <div role="status" className="card mb-8 p-8">
              <p className="flex gap-2 items-center">
                <Loader2 className="animate-spin text-primary" size={18} />
                Looking up {query}…
              </p>
              <div className="loading-line mt-6" />
              <div className="loading-line w-2/3 mt-2" />
            </div>
          )}
          {/* Active Result Card */}
          {result && (
            <section
              key={result.word.id}
              id="definition"
              aria-live="polite"
              aria-label="Lookup result"
              className="card mx-auto max-w-3xl mb-12 p-4 sm:p-8"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {result.source === "db" ? (
                    <span className="badge-db">
                      <Database className="h-3.5 w-3.5 shrink-0" />
                      Shared dictionary
                    </span>
                  ) : (
                    <span className="badge-ai">
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      {result.source === "context"
                        ? "Sentence meaning · private"
                        : "Sarvam AI · added to dictionary"}
                    </span>
                  )}
                  <MeaningLanguage
                    word={result.word}
                    busy={loading}
                    onChange={(lang) => runLookup(result.word.term, lang, true)}
                  />
                  {loading && (
                    <span role="status" className="text-xs">
                      Finding meaning…
                    </span>
                  )}
                </div>
                {result.source !== "context" && (
                  <span className="text-xs text-subtle">
                    Looked up {result.word.lookup_count}{" "}
                    {result.word.lookup_count === 1 ? "time" : "times"}
                  </span>
                )}
              </div>

              {result.notice && (
                <p className="mb-4 rounded-lg border border-warning/40 bg-warning/10 px-3.5 py-2 text-xs text-foreground">
                  {result.notice}
                </p>
              )}

              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="break-words font-heading text-3xl font-medium leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[44px]">
                    {result.word.script_text || result.word.term}
                  </h2>
                  {result.word.transliteration && (
                    <p className="mt-1.5 text-base italic text-muted-foreground">
                      {result.word.transliteration}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  disabled={audioLoading === -1}
                  onClick={() => handlePlayAudio()}
                  title="Listen to pronunciation (Bulbul TTS)"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-low text-foreground transition hover:border-primary hover:text-primary-muted disabled:opacity-50 sm:h-10 sm:w-10"
                  aria-label="Play pronunciation"
                >
                  {audioLoading === -1 ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
              </div>

              {audioError && (
                <p className="mt-2 text-xs text-error">{audioError}</p>
              )}

              <p className="mt-6 border-l-2 border-primary pl-4 text-lg leading-relaxed text-foreground sm:text-xl">
                {result.word.short_meaning}
              </p>
              <MeaningReview
                key={result.word.id + ":" + request.current}
                result={result}
                onSaved={() => refreshDiscussion((n) => n + 1)}
              />

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <select
                  value={translateTarget}
                  disabled={translating}
                  onChange={(e) => {
                    setTranslateTarget(e.target.value);
                    setTranslatedMeaning(null);
                  }}
                  aria-label="Translate meaning to language"
                  className="field h-11 w-auto py-0 pl-3 pr-8 text-base sm:h-10 sm:text-sm"
                >
                  {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                    <option key={code} value={code}>
                      {label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={translating}
                  onClick={handleTranslate}
                  className="btn-secondary h-11 px-3.5 py-0 text-sm sm:h-10"
                >
                  {translating
                    ? "Translating..."
                    : "Translate meaning & examples"}
                </button>
                {translatedMeaning && (
                  <span className="w-full whitespace-pre-line text-sm text-foreground">
                    {translatedMeaning}
                  </span>
                )}
              </div>

              {result.word.detailed_explanation && (
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {result.word.detailed_explanation}
                </p>
              )}

              {result.word.examples_json?.length > 0 && (
                <div className="mt-6 border-t border-border pt-5">
                  <h3 className="mb-3 text-[11px] font-medium uppercase tracking-[0.15em] text-subtle">
                    In a sentence
                  </h3>
                  <label className="flex items-center gap-3 mb-3 text-sm text-muted-foreground">
                    AI reading voice
                    <select
                      className="field w-auto"
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                    >
                      <option value="natural">Natural</option>
                      <option value="happy">Happy</option>
                      <option value="whisper">Whisper</option>
                    </select>
                  </label>
                  <ul className="space-y-3">
                    {result.word.examples_json.map((ex, i) => (
                      <li
                        key={i}
                        className="rounded-lg border border-border bg-surface-low p-4 text-sm text-muted-foreground"
                      >
                        <p className="text-base text-foreground">
                          {ex.sentence}
                        </p>
                        {ex.transliteration && (
                          <p className="mt-0.5 text-xs italic text-subtle">
                            {ex.transliteration}
                          </p>
                        )}
                        <p className="mt-1">{ex.translation}</p>
                        <button
                          type="button"
                          className="btn-secondary mt-3 text-sm px-3 py-1.5"
                          onClick={() => handlePlayAudio(i)}
                          disabled={audioLoading === i}
                        >
                          {audioLoading === i ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Volume2 size={16} />
                          )}
                          {audioLoading === i
                            ? "Preparing audio…"
                            : "Read sentence"}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <SaveWord word={result.word} />
              {result.source !== "context" && (
                <Discussion
                  key={result.word.id + ":" + discussionVersion}
                  topic={result.word.id}
                />
              )}
            </section>
          )}

          {/* Recently Discovered Feed */}
          <section aria-label="Recently discovered by readers">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="min-w-0 font-heading text-xl font-medium tracking-[-0.02em] text-foreground sm:text-2xl">
                <History
                  size={21}
                  className="inline-block mr-2 -mt-1 text-primary-muted"
                />
                Recently discovered
              </h2>
              <span className="shrink-0 whitespace-nowrap text-xs text-subtle">
                {recentWords.length} words
              </span>
            </div>

            {loadingRecent ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-28 animate-pulse rounded-lg border border-border bg-surface-container"
                  />
                ))}
              </div>
            ) : recentWords.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border bg-surface-low/50 p-8 text-center text-sm text-muted-foreground">
                No words saved yet. Search a word above to seed the dictionary.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {recentWords.map((group) => (
                  <RecentWord
                    group={group}
                    key={group[0].normalized_term}
                    open={openWordInstantly}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
        <DrawModal
          lang={selectedLang}
          open={drawOpen}
          onClose={() => setDrawOpen(false)}
          onSubmitText={(text) => runLookup(text)}
        />

        <footer className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-subtle sm:flex-row">
          <span>ReadMor · Sarvam AI Year-End Hackathon</span>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/demo" className="inline-flex min-h-9 items-center hover:text-primary-muted">
              Watch the demo
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex min-h-9 items-center transition hover:text-primary-muted"
            >
              How it works
            </Link>
            <Link
              href="/roadmap"
              className="inline-flex min-h-9 items-center transition hover:text-primary-muted"
            >
              Roadmap
            </Link>
            <Link
              href="/privacy"
              className="inline-flex min-h-9 items-center transition hover:text-primary-muted"
            >
              Privacy
            </Link>
          </div>
        </footer>
      </main>
    </>
  );
}
