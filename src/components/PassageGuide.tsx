"use client";
import { useEffect, useRef, useState } from "react";
import { LANGUAGE_LABELS } from "@/lib/types";
import { Sparkles, Volume2 } from "lucide-react";

export function PassageGuide({ passage }: { passage: string }) {
  const [language, setLanguage] = useState("en");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asked, setAsked] = useState("");
  const [speaking, setSpeaking] = useState(true);
  const [phase, setPhase] = useState("");
  const [error, setError] = useState("");
  const [clip, setClip] = useState("");
  const active = useRef<AbortController | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  useEffect(() => () => active.current?.abort(), []);
  function cancel() {
    active.current?.abort();
    audio.current?.pause();
    setPhase("");
  }
  async function listen(text: string) {
    cancel();
    const controller = new AbortController();
    active.current = controller;
    setError("");
    setPhase("Preparing voice…");
    try {
      const parts =
        text.match(/[\s\S]{1,480}(?:[।.!?]\s+|\s+|$)|[\s\S]{1,480}/g) || [];
      const urls: string[] = [];
      for (const part of parts) {
        const response = await fetch("/api/tts", {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: part,
            language_code: language,
            mode: "example",
          }),
        });
        const data = await response.json();
        if (!response.ok || !data.audio_url) throw Error();
        urls.push(data.audio_url);
      }
      if (controller.signal.aborted || !audio.current) return;
      const player = audio.current;
      let index = 0;
      player.onended = () => {
        if (controller.signal.aborted) return;
        index = (index + 1) % urls.length;
        player.src = urls[index];
        if (index) void player.play().catch(() => {});
      };
      setClip(urls[0]);
      player.src = urls[0];
      await player.play().catch(() => {
        /* Native controls allow playback after a browser blocks autoplay. */
      });
    } catch {
      if (!controller.signal.aborted)
        setError("Audio unavailable. You can still read the explanation.");
    } finally {
      if (!controller.signal.aborted) setPhase("");
    }
  }
  async function explain() {
    cancel();
    const controller = new AbortController();
    active.current = controller;
    setPhase("Reading your selection…");
    setError("");
    setClip("");
    try {
      const response = await fetch("/api/explain", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passage,
          question,
          language,
          previous: question ? answer : "",
        }),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error);
      if (controller.signal.aborted) return;
      setAsked(question);
      setQuestion("");
      setAnswer(data.answer);
      setPhase("");
      if (speaking) await listen(data.answer);
    } catch (e) {
      if (!controller.signal.aborted) {
        setError(e instanceof Error ? e.message : "Try again.");
        setPhase("");
      }
    }
  }
  return (
    <section
      aria-label="Reading assistant"
      className="mt-4 rounded-xl border border-border bg-surface-low p-4"
    >
      <h3 className="flex gap-2 items-center font-medium">
        <Sparkles size={17} className="text-primary-muted" />
        Ask about this passage
      </h3>
      <blockquote className="mt-3 max-h-32 overflow-auto break-words border-l-2 border-primary pl-3 text-sm whitespace-pre-wrap">
        {passage}
      </blockquote>
      {passage.length > 1500 ? (
        <p className="text-sm mt-2 text-error">
          Highlight a shorter passage in the box above (up to 1,500 characters).
        </p>
      ) : (
        <>
          {answer && (
            <div className="mt-4 space-y-2">
              <p className="text-sm text-muted-foreground">
                {asked || "What does this mean?"}
              </p>
              <p
                className="break-words leading-relaxed"
                lang={language === "od" ? "or" : language}
              >
                {answer}
              </p>
            </div>
          )}
          <audio
            className={clip ? "w-full mt-3" : "hidden"}
            ref={audio}
            controls
            aria-label="AI explanation audio"
          />
          {answer && !clip && !phase && (
            <button className="chip mt-2" onClick={() => listen(answer)}>
              <Volume2 size={16} />
              Listen to answer
            </button>
          )}
          <form
            className="mt-3 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!phase) void explain();
            }}
          >
            <input
              className="field text-base"
              aria-label="Question about passage"
              placeholder={
                answer
                  ? "Ask a follow-up…"
                  : "Optional question, e.g. Why is this funny?"
              }
              value={question}
              maxLength={300}
              disabled={!!phase}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <div className="flex flex-wrap items-center gap-3">
              <select
                className="field w-auto"
                aria-label="Explanation language"
                disabled={!!phase}
                value={language}
                onChange={(e) => {
                  cancel();
                  setLanguage(e.target.value);
                  setAnswer("");
                  setClip("");
                  setError("");
                }}
              >
                {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="accent-secondary"
                  checked={speaking}
                  disabled={!!phase}
                  onChange={(e) => setSpeaking(e.target.checked)}
                />
                Read aloud
              </label>
              <button className="btn-primary text-sm" disabled={!!phase}>
                {question.trim() ? "Ask question" : "Explain selection"}
              </button>
              {phase && (
                <button type="button" className="chip" onClick={cancel}>
                  Cancel
                </button>
              )}
            </div>
          </form>
          <p className="text-xs mt-3 text-muted-foreground">
            Sarvam receives your selection, question and previous answer for
            follow-ups. AI answers and voices can make mistakes.
          </p>
          <p role="status" className="mt-1 text-sm">
            {phase || error}
          </p>
        </>
      )}
    </section>
  );
}
