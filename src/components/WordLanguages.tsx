"use client";
import { useState, useEffect } from "react";
import { WordRecord, LANGUAGE_LABELS } from "@/lib/types";

export function MeaningLanguage({
  word,
  onChange,
  busy,
}: {
  word: WordRecord;
  onChange: (lang: string) => void;
  busy: boolean;
}) {
  const [available, setAvailable] = useState<string[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    setAvailable([]);
    fetch(
      "/api/words?grouped=1&term=" + encodeURIComponent(word.normalized_term),
      { signal: controller.signal },
    )
      .then((r) => r.json())
      .then((data) => {
        if (!controller.signal.aborted)
          setAvailable(
            (data.groups?.[0] || []).map((w: WordRecord) => w.language_code),
          );
      })
      .catch(() => {
        /* Other languages remain searchable. */
      });
    return () => controller.abort();
  }, [word.id, word.normalized_term]);
  const saved = new Set([word.language_code, ...available]);
  return (
    <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
      Meaning in
      <select
        aria-label="Meaning language"
        className="field w-auto max-w-full py-1.5"
        disabled={busy}
        value={word.language_code}
        onChange={(e) => onChange(e.target.value)}
      >
        <optgroup label="Dictionary meanings">
          {Array.from(saved).map((code) => (
            <option key={code} value={code}>
              {LANGUAGE_LABELS[code] || code}
            </option>
          ))}
        </optgroup>
        <optgroup label="Look up in another language">
          {Object.entries(LANGUAGE_LABELS)
            .filter(([code]) => !saved.has(code))
            .map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
        </optgroup>
      </select>
    </label>
  );
}

export function RecentWord({
  group,
  open,
}: {
  group: WordRecord[];
  open: (w: WordRecord) => void;
}) {
  const [lang, setLang] = useState("");
  const word = group.find((w) => w.language_code === lang) || group[0];
  const title = word.script_text || word.term;
  return (
    <article className="recent-card group">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => open(word)}
          className="min-w-0 break-words text-left font-heading text-xl font-medium leading-snug tracking-[-0.01em] text-foreground after:absolute after:inset-0 after:rounded-xl group-hover:text-primary-muted"
        >
          {title}
        </button>
        {group.length > 1 ? (
          <select
            aria-label={"Meanings of " + word.term}
            className="field relative z-10 w-auto max-w-[52%] py-1"
            value={word.language_code}
            onChange={(e) => setLang(e.target.value)}
          >
            {group.map((w) => (
              <option value={w.language_code} key={w.language_code}>
                {LANGUAGE_LABELS[w.language_code] || w.language_code}
              </option>
            ))}
          </select>
        ) : (
          <span className="badge-sm shrink-0">
            {LANGUAGE_LABELS[word.language_code] || word.language_code}
          </span>
        )}
      </div>
      {word.transliteration && (
        <p className="text-xs italic text-subtle">{word.transliteration}</p>
      )}
      <p
        key={word.id}
        className="meaning-text mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground"
      >
        {word.short_meaning}
      </p>
      <div className="mt-3 flex items-center justify-between text-[11px] text-subtle">
        <span>
          {group.length > 1
            ? group.length + " languages"
            : word.source === "community"
              ? "Community"
              : "Sarvam AI"}
        </span>
        <span>{word.lookup_count} lookups</span>
      </div>
    </article>
  );
}
