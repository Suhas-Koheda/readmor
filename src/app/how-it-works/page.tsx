import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Database,
  PenTool,
  ShieldCheck,
  Sparkles,
  Volume2,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

const STEPS = [
  {
    number: "01",
    icon: PenTool,
    title: "Type or draw with a language hint",
    description:
      "Search any word you meet in a book — or sketch it on the drawing pad. Pick a language so ReadMor reads the script accurately, or leave it on Auto-detect.",
    tag: "Reader Input",
  },
  {
    number: "02",
    icon: ShieldCheck,
    title: "Clean & protect the query",
    description:
      "The query is normalized, trimmed, and sanitized before hitting the database or AI, keeping lookups reliable and safe from prompt injection.",
    tag: "Guardrails",
  },
  {
    number: "03",
    icon: Database,
    title: "Check community memory first",
    description:
      "ReadMor looks up the shared dictionary first. If another reader already searched the word, you get the answer instantly and its lookup counter ticks up.",
    tag: "Instant Cache Hit",
  },
  {
    number: "04",
    icon: Sparkles,
    title: "Ask Sarvam AI when it's new",
    description:
      "On a new word, Sarvam 105B returns structured meaning, native script, English-letter pronunciation, literary context, and an example sentence.",
    tag: "AI Fallback",
  },
  {
    number: "05",
    icon: BookOpen,
    title: "Save for every future reader",
    description:
      "Every new AI explanation is saved back into the shared dictionary so the community builds a faster, richer Indian-language glossary with every book read.",
    tag: "Compounding Memory",
  },
  {
    number: "06",
    icon: Volume2,
    title: "Translate, listen & moderate",
    description:
      "Moderators keep verified meanings and prune noisy ones on /admin. Translation (Mayura), handwriting OCR (Document AI), and pronunciation audio (Bulbul) extend the loop.",
    tag: "Human-in-the-Loop",
  },
];

export default function HowItWorksPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
      <header className="mb-10 flex items-start justify-between gap-4 border-b border-paper-200 pb-6 dark:border-white/10">
        <div>
          <Link
            href="/"
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-ink-500 transition hover:text-accent-terracotta dark:text-paper-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to dictionary
          </Link>
          <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-accent-terracotta">
            <Sparkles className="h-3.5 w-3.5" />
            <span>ReadMor</span>
          </div>
          <h1 className="font-serif text-4xl font-semibold tracking-tight text-ink-900 dark:text-paper-50">
            How the Loop Works
          </h1>
          <p className="mt-2 max-w-xl text-sm text-ink-500 dark:text-paper-300">
            Every lookup checks shared reader memory first, falls back to Sarvam
            AI only when needed, and saves the answer so the next reader gets it
            instantly.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <div className="relative space-y-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <section
              key={step.number}
              className="flex gap-4 rounded-2xl border border-paper-200 bg-white/85 p-5 shadow-sm transition hover:border-accent-terracotta/40 dark:border-white/10 dark:bg-white/[0.04] sm:p-6"
            >
              <div className="flex shrink-0 flex-col items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-terracotta/10 text-accent-terracotta">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-[11px] font-medium text-ink-300 dark:text-paper-300/60">
                  {step.number}
                </span>
              </div>

              <div className="min-w-0">
                <span className="inline-block rounded-full bg-paper-100 px-2.5 py-0.5 text-[11px] font-medium text-ink-500 dark:bg-white/10 dark:text-paper-200">
                  {step.tag}
                </span>
                <h2 className="mt-2 font-serif text-xl font-semibold text-ink-900 dark:text-paper-50">
                  {step.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-700 dark:text-paper-200">
                  {step.description}
                </p>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
