"use client";
import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { LookupResponse, LANGUAGE_LABELS } from "@/lib/types";

function Sources({ result }: { result: LookupResponse }) {
  const { word, references } = result;
  const query =
    word.term + " " + (LANGUAGE_LABELS[word.language_code] || "") + " meaning";
  return (
    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-3">
      {!!references?.length && <span>References consulted</span>}
      {references?.map(({ url, title }) => (
        <a
          key={url}
          href={url}
          className="underline break-all"
          target="_blank"
          rel="noopener noreferrer"
        >
          {title}
        </a>
      ))}
      <a
        className="underline"
        href={"https://www.google.com/search?q=" + encodeURIComponent(query)}
        target="_blank"
        rel="noopener noreferrer"
      >
        Check on Google ↗
      </a>
    </div>
  );
}

export function MeaningReview({
  result,
  onSaved,
}: {
  result: LookupResponse;
  onSaved: () => void;
}) {
  const [step, setStep] = useState<"check" | "refine" | "done" | "saved">(
    "check",
  );
  const [context, setContext] = useState("");
  const [revision, setRevision] = useState<LookupResponse>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const word = result.word;
  async function revise() {
    setBusy(true);
    setError("");
    setRevision(undefined);
    try {
      const response = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          term: word.term,
          language_code: word.language_code,
          refine: true,
          context_sentence: context,
        }),
      });
      if (!response.ok) throw Error();
      setRevision(await response.json());
    } catch {
      setError("Could not get another meaning. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    if (!revision) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        "/api/community?topic=" + encodeURIComponent(word.id),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "sense",
            term: word.term,
            lang: word.language_code,
            content: revision.word.short_meaning,
          }),
        },
      );
      if (!response.ok) throw Error();
      setStep("saved");
      setContext("");
      onSaved();
    } catch {
      setError("Could not save this meaning. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Sources result={result} />
      <div className="mt-4 rounded-xl bg-surface-low p-4 text-sm">
        {step === "check" && (
          <div className="flex flex-wrap items-center gap-3">
            <p className="mr-auto font-medium">
              Does this meaning fit your book?
            </p>
            <button
              className="btn-primary text-sm"
              onClick={() => setStep("done")}
            >
              Yes, it fits
            </button>
            <button
              className="btn-secondary px-3 py-1.5 text-sm"
              onClick={() => setStep("refine")}
            >
              Try another meaning
            </button>
          </div>
        )}
        {step === "refine" && (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void revise();
              }}
            >
              <label className="font-medium">
                What comes before or after this word?
                <textarea
                  className="field my-3 text-base"
                  rows={2}
                  maxLength={300}
                  placeholder="Optional · paste a sentence or describe the scene"
                  value={context}
                  disabled={busy}
                  onChange={(e) => {
                    setContext(e.target.value);
                    setRevision(undefined);
                  }}
                />
              </label>
              <p className="text-xs text-muted-foreground mb-3">
                Only the word goes to reference sites. Sarvam uses the sentence
                privately to find a better meaning.
              </p>
              <button disabled={busy} className="btn-primary text-sm">
                {busy && <Loader2 size={15} className="animate-spin" />}Find
                another meaning
              </button>
              <button
                className="chip text-sm"
                disabled={busy}
                type="button"
                onClick={() => {
                  setStep("check");
                  setRevision(undefined);
                  setError("");
                  setContext("");
                }}
              >
                Back
              </button>
            </form>
            {revision && (
              <div className="border-t border-border mt-4 pt-4">
                <p className="font-medium text-base">
                  {revision.word.short_meaning}
                </p>
                <p className="mt-2 leading-relaxed">
                  {revision.word.detailed_explanation}
                </p>
                <Sources result={revision} />
                <p className="my-3 text-xs text-muted-foreground">
                  Saving publishes only the short meaning shown in bold to this
                  word’s dictionary entry. Check it for private details first.
                </p>
                <button
                  disabled={busy}
                  className="btn-primary text-sm"
                  onClick={save}
                >
                  Save this meaning
                </button>
                <button
                  disabled={busy}
                  className="chip text-sm"
                  onClick={() => {
                    setStep("done");
                    setContext("");
                  }}
                >
                  Keep private
                </button>
              </div>
            )}
          </>
        )}
        {(step === "done" || step === "saved") && (
          <div role="status" className="flex gap-2 items-center">
            <Check size={16} />
            {step === "saved"
              ? "Meaning saved with this word."
              : revision
                ? revision.word.short_meaning
                : "All set. No additional entry saved."}
          </div>
        )}
        {error && (
          <p role="alert" className="text-error mt-2">
            {error}
          </p>
        )}
      </div>
    </>
  );
}
