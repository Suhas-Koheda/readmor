"use client";
import { useState, useEffect } from "react";
import { Bookmark, Download, Share2 } from "lucide-react";
import { LANGUAGE_LABELS, WordRecord, normalizeTerm } from "@/lib/types";
type Card = {
  lookupTerm?: string;
  term: string;
  lang: string;
  meaning: string;
  book: string;
};
const storage = "readmor-shelf-v1";
function read(): Card[] {
  const saved = JSON.parse(localStorage.getItem(storage) || "[]");
  if (!Array.isArray(saved)) throw Error("Invalid shelf");
  return saved;
}
function useShelf() {
  const [cards, setCards] = useState<Card[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    function sync() {
      try {
        setCards(read());
        setError("");
      } catch {
        setError("Browser storage is unavailable.");
      }
    }
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("shelf", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("shelf", sync);
    };
  }, []);
  function update(card: Card, remove = false) {
    try {
      const other = read().filter(
        (c) =>
          !(
            c.term === card.term &&
            c.book === card.book &&
            c.lang === card.lang
          ),
      );
      localStorage.setItem(
        storage,
        JSON.stringify(remove ? other : [card, ...other]),
      );
      window.dispatchEvent(new Event("shelf"));
    } catch {
      setError("Could not update browser storage.");
    }
  }
  return { cards, update, error };
}
export function SaveWord({ word }: { word: WordRecord }) {
  const { cards, update, error } = useShelf();
  const [book, setBook] = useState("");
  const card = {
    term: word.script_text || word.term,
    lookupTerm: word.term,
    lang: word.language_code,
    meaning: word.short_meaning,
    book: book.trim(),
  };
  const exists = cards.some(
    (c) => c.term === card.term && c.lang === card.lang && c.book === card.book,
  );
  return (
    <form
      className="flex flex-wrap items-center gap-2 mt-6"
      onSubmit={(e) => {
        e.preventDefault();
        update(card);
      }}
    >
      <input
        className="field flex-1 min-w-[9rem]"
        list="books"
        placeholder="Book title (optional)"
        aria-label="Book title"
        value={book}
        maxLength={80}
        onChange={(e) => setBook(e.target.value)}
      />
      <datalist id="books">
        {Array.from(new Set(cards.map((c) => c.book))).map((b) => (
          <option key={b} value={b} />
        ))}
      </datalist>
      <button disabled={exists} className="btn-secondary py-2 px-4 text-sm">
        <Bookmark size={16} />
        {exists ? "Saved" : "Save word"}
      </button>
      {error}
    </form>
  );
}
export function Shelf({
  lookup,
}: {
  lookup: (term: string, lang: string) => void;
}) {
  const { cards, update, error } = useShelf();
  const [book, setBook] = useState("");
  const [shared, setShared] = useState<Card[]>();
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");
  useEffect(() => {
    function open() {
      if (!location.hash.startsWith("#list=")) {
        setShared(undefined);
        return;
      }
      try {
        const list = JSON.parse(decodeURIComponent(location.hash.slice(6)));
        if (
          !Array.isArray(list) ||
          list.length > 300 ||
          !list.every(
            (c) =>
              c &&
              (c.lookupTerm === undefined ||
                (typeof c.lookupTerm === "string" &&
                  c.lookupTerm.length <= 120)) &&
              [c.book, c.lang, c.term, c.meaning].every(
                (s) => typeof s === "string" && s.length <= 500,
              ) &&
              Object.prototype.hasOwnProperty.call(LANGUAGE_LABELS, c.lang),
          )
        )
          throw Error();
        setShared(list);
      } catch {
        setMessage("Invalid glossary link.");
      }
    }
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  const books = Array.from(new Set(cards.map((c) => c.book).filter(Boolean)));
  const visible = shared ?? cards.filter((c) => !book || book === c.book);
  const [languages, setLanguages] = useState<Record<string, string>>({});
  const groups = new Map<string, Card[]>();
  for (const card of visible) {
    const key = JSON.stringify([
      card.book,
      normalizeTerm(card.lookupTerm || card.term),
    ]);
    const group = groups.get(key) || [];
    if (!group.some((item) => item.lang === card.lang)) group.push(card);
    groups.set(key, group);
  }
  async function share() {
    const url =
      location.origin + "/#list=" + encodeURIComponent(JSON.stringify(visible));
    if (url.length > 30000 || visible.length > 300) {
      setMessage("Select a smaller book to share or export flashcards.");
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Glossary link copied.");
    } catch {
      setLink(url);
    }
  }
  function download() {
    const escape = (s: string) =>
      s.replace(/[\r\n\t]/g, " ").replace(/^\s*[=+@-]/, "'$&");
    const text = visible
      .map((c) => [c.term, c.meaning].map(escape).join("\t"))
      .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([text], { type: "text/tab-separated-values;charset=utf-8" }),
    );
    a.download = "readmor.tsv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <section className="reader-panel">
      <h1>
        {shared ? "Shared glossary" : "Saved words"} · {groups.size}
      </h1>
      <p className="text-sm text-muted-foreground mt-3">
        {shared
          ? "Reader-shared text. Save a word to keep it on this device."
          : "Saved on this device. A share link includes the displayed words, meanings and book titles."}
      </p>
      <div className="flex flex-wrap gap-2 mt-4">
        {shared ? (
          <a href="#" className="chip">
            My shelf
          </a>
        ) : (
          <select
            className="field w-auto max-w-full"
            aria-label="Filter by book"
            value={book}
            onChange={(e) => {
              setBook(e.target.value);
              setMessage("");
              setLink("");
            }}
          >
            <option value="">All books</option>
            {books.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        )}
        {!!visible.length && (
          <>
            <button className="chip" onClick={share}>
              <Share2 size={16} />
              Share list
            </button>
            <button className="chip" onClick={download}>
              <Download size={16} />
              Flashcards
            </button>
          </>
        )}
      </div>
      {link && (
        <input
          readOnly
          className="field"
          value={link}
          onFocus={(e) => e.target.select()}
          aria-label="Glossary link"
        />
      )}
      <p role="status" className="text-sm">
        {message || error}
      </p>
      {Array.from(groups, ([i, group]) => {
        const c = group.find((item) => item.lang === languages[i]) || group[0];
        return (
          <div
            key={i}
            className="flex items-center justify-between gap-3 mt-3 pt-3 border-t border-border"
          >
            <div className="min-w-0 break-words">
              <button
                className="font-medium hover:text-primary-muted"
                onClick={() => lookup(c.lookupTerm || c.term, c.lang)}
              >
                {c.term}
              </button>
              <small className="ml-2 text-subtle">
                {c.book}{" "}
                {group.length === 1 ? (
                  LANGUAGE_LABELS[c.lang]
                ) : (
                  <select
                    className="field w-auto py-1"
                    aria-label={"Saved meanings of " + (c.lookupTerm || c.term)}
                    value={c.lang}
                    onChange={(e) =>
                      setLanguages({ ...languages, [i]: e.target.value })
                    }
                  >
                    {group.map((v) => (
                      <option key={v.lang} value={v.lang}>
                        {LANGUAGE_LABELS[v.lang]}
                      </option>
                    ))}
                  </select>
                )}
              </small>
              <p className="text-sm">{c.meaning}</p>
            </div>
            <button
              className="text-sm text-primary-muted"
              onClick={() => update(c, !shared)}
            >
              {shared
                ? cards.some(
                    (x) =>
                      x.term === c.term &&
                      x.lang === c.lang &&
                      x.book === c.book,
                  )
                  ? "Saved"
                  : "Save"
                : "Remove"}
            </button>
          </div>
        );
      })}
    </section>
  );
}
