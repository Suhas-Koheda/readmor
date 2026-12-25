"use client";
import { useState, useEffect } from "react";
import { LANGUAGE_LABELS } from "@/lib/types";
import type { publicPosts } from "@/lib/community";
import { ThumbsUp, BadgeCheck } from "lucide-react";

type Post = ReturnType<typeof publicPosts>[number];
export function Discussion({
  topic,
  adminKey,
}: {
  topic: string;
  adminKey?: string;
}) {
  const [data, setData] = useState<{
    posts: Post[];
    helpful: number;
    voted: boolean;
  }>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [lang, setLang] = useState("hi");
  const board = topic === "board";
  const url = "/api/community?topic=" + encodeURIComponent(topic);
  const headers: Record<string, string> = adminKey
    ? { "x-admin-key": adminKey }
    : {};
  async function refresh() {
    const response = await fetch(url, { headers, cache: "no-store" });
    const json = await response.json();
    if (!response.ok) throw Error(json.error);
    setData(json);
  }
  useEffect(() => {
    refresh().catch((e) => setError(e.message));
  }, [topic, adminKey]);
  async function change(
    kind: string,
    parent = "",
    content = "",
    form?: HTMLFormElement,
  ) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(url + (adminKey ? "&id=" + parent : ""), {
        method: adminKey ? "DELETE" : "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: adminKey
          ? undefined
          : JSON.stringify({ kind, parent, content, lang }),
      });
      if (!response.ok) throw Error((await response.json()).error);
      form?.reset();
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Try again later.");
    } finally {
      setBusy(false);
    }
  }
  function composer(kind: string, parent = "") {
    const label =
      kind === "request"
        ? "Ask readers"
        : kind === "answer"
          ? "Reply"
          : "Post note";
    return (
      <form
        className="flex flex-wrap gap-2 mt-3"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          void change(
            kind,
            parent,
            String(new FormData(form).get("content")),
            form,
          );
        }}
      >
        {kind === "request" && (
          <select
            aria-label="Word language"
            className="field w-auto"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
          >
            {Object.entries(LANGUAGE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        )}
        <input
          className="field flex-1 min-w-[9rem]"
          name="content"
          required
          maxLength={kind === "request" ? 120 : 500}
          aria-label={label}
          placeholder={
            kind === "request"
              ? "Which word needs a definition?"
              : kind === "answer"
                ? "Explain this word in English"
                : "Add a public reading note"
          }
        />
        <button disabled={busy || !data} className="btn-primary text-sm">
          {label}
        </button>
      </form>
    );
  }
  function vote(count: number, voted: boolean, parent = "") {
    return (
      <button
        className="btn-secondary text-sm py-1.5 px-3 disabled:opacity-70"
        disabled={busy || voted}
        onClick={() => change("vote", parent)}
      >
        <ThumbsUp size={15} />
        {voted ? "Voted" : "Helpful"} · {count}
      </button>
    );
  }
  function post(p: Post) {
    return (
      <article
        key={p.id}
        className="mt-3 border-t border-border pt-3 space-y-2 break-words"
      >
        {adminKey && (
          <small>
            {p.kind} · {p.topic}
          </small>
        )}
        {p.kind === "sense" && (
          <strong className="text-primary-muted text-sm">
            Another meaning · reader submitted
          </strong>
        )}
        <p className={p.kind === "request" ? "font-medium" : "text-sm"}>
          {p.content}
        </p>
        {p.trusted && (
          <span className="badge-db">
            <BadgeCheck size={14} />
            Trusted contributor
          </span>
        )}
        {adminKey ? (
          <button
            disabled={busy}
            className="text-error text-sm"
            onClick={() => change("remove", p.id)}
          >
            Remove
          </button>
        ) : p.kind === "request" ? (
          <div className="pl-4">
            {data?.posts.filter((x) => x.parent === p.id).map(post)}
            {composer("answer", p.id)}
          </div>
        ) : p.mine ? (
          <small>Your contribution · {p.helpful} helpful</small>
        ) : (
          vote(p.helpful, p.voted, p.id)
        )}
      </article>
    );
  }
  return (
    <section className="mt-5 border-t border-border pt-5">
      <div className="flex items-center flex-wrap justify-between gap-2">
        <h3 className="font-medium text-lg">
          {adminKey
            ? "Moderate contributions"
            : board
              ? "Help a fellow reader"
              : "Reader notes"}
        </h3>
        {!board && !adminKey && data && vote(data.helpful, data.voted)}
      </div>
      {!adminKey && (
        <>
          <p className="text-sm text-muted-foreground">
            {board
              ? "Ask about a rare word or share its meaning. Three helpful votes earn a badge on an answer. "
              : ""}
            Posts are public. Leave out personal details.
          </p>
          {composer(board ? "request" : "note")}
        </>
      )}
      {error && (
        <p role="alert" className="text-error text-sm">
          {error}
        </p>
      )}
      {data?.posts.filter((p) => adminKey || !p.parent).map(post)}
    </section>
  );
}
