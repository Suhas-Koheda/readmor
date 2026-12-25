"use client";
import { useState } from "react";
import { recognize } from "@/lib/recognize";
export function Reader({
  lang,
  lookup,
}: {
  lang: string;
  lookup: (term: string) => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function scan(file: File) {
    setBusy(true);
    setError("");
    try {
      if (file.size > 20000000) throw Error();
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width * scale;
      canvas.height = bitmap.height * scale;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.filter = "grayscale(1) contrast(130%)";
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const result = await recognize(canvas.toDataURL(), lang, true);
      if (!result) throw Error();
      setText(result.slice(0, 16000));
    } catch {
      setError(
        "Could not read this page. Select the script above and try a clear, upright photo under 20 MB.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="reader-panel">
      <summary>Read a page</summary>
      <p className="my-3 text-sm text-muted-foreground">
        Paste a passage or choose a page photo. Photos go to Sarvam for
        recognition. Select a language above for local fallback. Tap a word
        below to look it up.
      </p>
      <input
        type="file"
        className="w-full text-sm file:btn-secondary"
        aria-label="Page photo"
        accept="image/*"
        disabled={busy}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void scan(file);
          e.target.value = "";
        }}
      />
      <p role="status" className="text-sm">
        {busy ? "Reading page…" : error}
      </p>
      <textarea
        aria-label="Page text"
        className="field mt-3"
        rows={3}
        maxLength={16000}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste from a book, PDF or article…"
      />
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
    </details>
  );
}
