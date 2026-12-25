import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
      <header className="mb-8 flex items-start justify-between gap-4 border-b border-paper-200 pb-6 dark:border-white/10">
        <div>
          <Link
            href="/"
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-ink-500 transition hover:text-accent-terracotta dark:text-paper-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to dictionary
          </Link>
          <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-accent-terracotta">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>ReadMor</span>
          </div>
          <h1 className="font-serif text-3xl font-semibold text-ink-900 dark:text-paper-50 sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-1.5 text-xs text-ink-500 dark:text-paper-300">
            Last updated: December 25, 2026
          </p>
        </div>
        <ThemeToggle />
      </header>

      <article className="space-y-6 rounded-2xl border border-paper-200 bg-white/85 p-6 text-sm leading-relaxed text-ink-700 shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:text-paper-200 sm:p-8">
        <section>
          <h2 className="font-serif text-xl font-semibold text-ink-900 dark:text-paper-50">
            1. Zero-Login, No Personal Accounts
          </h2>
          <p className="mt-2">
            ReadMor does not require you to sign up, log in, or share your name,
            email address, phone number, or location to search words.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-ink-900 dark:text-paper-50">
            2. What We Store in the Shared Dictionary
          </h2>
          <p className="mt-2">
            When a word is looked up for the first time, the word, its
            detected language code, script form, transliteration, definition,
            examples, source (`sarvam-ai` or `community`), timestamp, and
            aggregate `lookup_count` are saved in our database (Turso) so future
            readers receive instant cache-hit results. Do not submit sensitive
            or personal text into the dictionary search bar.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-ink-900 dark:text-paper-50">
            3. Third-Party AI Processing (Sarvam AI)
          </h2>
          <p className="mt-2">
            On a cache miss, your search query is sent to Sarvam AI APIs
            (`sarvam-105b` for structured definitions, and optional future
            integrations such as Mayura translation, Document AI OCR, and Bulbul
            TTS) solely to generate the dictionary response.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-ink-900 dark:text-paper-50">
            4. Local Browser Storage
          </h2>
          <p className="mt-2">
            We store your light/dark theme preference in `localStorage`
            (`readmor-theme`). If you unlock the moderator console (`/admin`),
            the moderator key is kept only in your browser&apos;s `sessionStorage`
            for the duration of the tab.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-ink-900 dark:text-paper-50">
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
