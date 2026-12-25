"use client";
import { useState, useRef, useEffect } from "react";
import { LANGUAGE_LABELS } from "@/lib/types";
import { PagePhoto } from "./PagePhoto";
import { PassageGuide } from "./PassageGuide";
export function Reader({
  active,
  onLanguage,
  lang,
  lookup,
}: {
  active: boolean;
  onLanguage: (lang: string) => void;
  lang: string;
  lookup: (term: string) => void;
}) {
  const [text, setText] = useState("");
  const [selection, setSelection] = useState("");

  const editor = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const field = editor.current;
    if (!field) return;
    // Native selection also covers touch handles and accessibility tools.
    function selectText() {
      if (!field || field !== document.activeElement) return;
      const part = field.value
        .slice(field.selectionStart, field.selectionEnd)
        .trim();
      if (part) setSelection(part);
    }
    field.addEventListener("select", selectText);
    field.addEventListener("selectionchange", selectText);
    return () => {
      field.removeEventListener("select", selectText);
      field.removeEventListener("selectionchange", selectText);
    };
  }, []);
  const passage = selection || text.trim();
  const lines = text
    .split(/\n+|(?<=[।!?。])\s*|(?<=\.)\s+/u)
    .map((line) => line.trim())
    .filter(Boolean);
  function replaceText(value: string) {
    setText(value);
    setSelection("");
  }
  return (
    <section className="reader-panel">
      <h1>Read a page</h1>
      <p className="my-3 text-sm text-muted-foreground">
        Choose a photo or paste a passage. Highlight text in the box or pick a
        line to hear an explanation.
      </p>
      <label className="flex items-center gap-2 text-sm">
        Page language
        <select
          className="field w-auto"
          value={lang}
          onChange={(e) => onLanguage(e.target.value)}
        >
          <option value="">Auto-detect</option>
          {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <PagePhoto lang={lang} onRead={replaceText} />
      <textarea
        aria-label="Page text"
        className="field mt-3 text-base leading-relaxed"
        rows={4}
        maxLength={16000}
        value={text}
        onChange={(e) => replaceText(e.target.value)}
        ref={editor}
        placeholder="Paste from a book, PDF or article…"
      />
      {!!text.trim() && (
        <>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            {lines.length > 1 && (
              <select
                aria-label="Choose a line"
                className="field min-w-0 sm:flex-1"
                value={lines.indexOf(selection)}
                onChange={(e) =>
                  setSelection(lines[Number(e.target.value)] || "")
                }
              >
                <option value="-1">
                  {selection ? "Highlighted text" : "Whole passage"}
                </option>
                {lines.map((line, i) => (
                  <option key={i} value={i}>
                    {i + 1}. {line.slice(0, 65)}
                  </option>
                ))}
              </select>
            )}
            {selection && (
              <button className="chip text-sm" onClick={() => setSelection("")}>
                Use all text
              </button>
            )}
            <button className="chip text-sm" onClick={() => replaceText("")}>
              Clear text
            </button>
          </div>
          {active && passage && (
            <PassageGuide key={passage} passage={passage} />
          )}
          <h3 className="mt-4 text-sm font-medium">
            Tap a word for its dictionary entry
          </h3>
        </>
      )}
      <div className="mt-3 max-h-64 overflow-auto leading-loose whitespace-pre-wrap">
        {text
          .split(/([\p{L}\p{M}\u200c\u200d]+(?:['’-][\p{L}\p{M}]+)*)/gu)
          .map((w, i) =>
            i % 2 ? (
              <button
                key={i}
                className="hover:bg-surface-low hover:text-primary-muted break-all"
                onClick={() => lookup(w)}
              >
                {w}
              </button>
            ) : (
              w
            ),
          )}
      </div>
      <p className="text-sm text-muted-foreground mt-3">
        For browser articles, PDFs and e-books that allow text selection,{" "}
        <a className="underline" href="/readmor-extension.zip" download>
          download the shortcut
        </a>
        . Unzip and load unpacked in Chrome Extensions with developer mode
        enabled. Click its toolbar icon on ReadMor once, then right-click
        selected text and choose Look up in ReadMor.
      </p>
    </section>
  );
}
