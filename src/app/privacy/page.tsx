import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function PrivacyPage() {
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
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>ReadMor</span>
          </div>
          <h1 className="font-heading text-3xl font-medium leading-none tracking-tight text-foreground sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-1.5 text-xs text-subtle">
            Last updated: December 25, 2026
          </p>
        </div>
        <ThemeToggle />
      </header>

      <article className="card space-y-6 p-4 text-sm leading-relaxed text-muted-foreground sm:p-8">
        <section>
          <h2 className="font-heading text-xl font-medium leading-snug tracking-[-0.01em] text-foreground">
            1. Zero-Login, No Personal Accounts
          </h2>
          <p className="mt-2">
            ReadMor does not require you to sign up, log in, or share your name,
            email address, phone number, or location to search words.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-medium leading-snug tracking-[-0.01em] text-foreground">
            2. What We Store in the Shared Dictionary
          </h2>
          <p className="mt-2">
            When a word is looked up for the first time, the word, its
            detected language code, script form, transliteration, definition,
            examples, source (`sarvam-ai` or `community`), timestamp, and
            aggregate `lookup_count` are saved in our database so future
            readers receive instant cache-hit results. Do not submit sensitive
            or personal text into the dictionary search bar.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-medium leading-snug tracking-[-0.01em] text-foreground">
            3. Third-Party AI Processing (Sarvam AI)
          </h2>
          <p className="mt-2">
            New terms and requests for another meaning send the word to Wiktionary, Wikipedia and, if configured, Google Search. The Google link opens a separate search. Sarvam receives the word, reference excerpts and optional surrounding text. Saving another meaning publishes the short gloss on the word’s entry. Sentence-specific
            definitions stay out of the shared dictionary. Translation sends the
            meaning and example translations. Pronunciation sends the word. Reading an example sends its sentence and selected tone.
            Sketches and submitted photo areas go to Sarvam for recognition, with a local fallback. When you ask about a passage, Sarvam receives the selected text, your question and the previous answer for follow-ups. Read aloud sends the answer for speech synthesis. These discussions stay out of the shared dictionary. Tapping a word starts a standard dictionary lookup.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-medium leading-snug tracking-[-0.01em] text-foreground">
            4. Local Browser Storage
          </h2>
          <p className="mt-2">
            Saved words and book titles stay in this browser. Glossary links include
            the displayed titles, words and meanings. Anyone with a link can read them.
            Public notes, requests and answers are shared. Answers may appear in the
            open dictionary API. A one-year reader cookie helps count votes and
            identify your posts. Clearing it loses that association.
            We store your light/dark theme preference in local storage
            (`readmor-theme`). If you unlock the moderator console (`/admin`),
            the moderator key is kept only in your browser&apos;s `sessionStorage`
            for the duration of the tab.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-medium leading-snug tracking-[-0.01em] text-foreground">
            5. Moderation & Removal
          </h2>
          <p className="mt-2">
            Project moderators can review saved dictionary entries, verify
            community meanings, or delete inaccurate or inappropriate entries via
            the `/admin` console.
          </p>
        </section>
      </article>
    </main>
  );
}
