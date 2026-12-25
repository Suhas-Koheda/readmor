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
      "The query is normalized, trimmed, and sanitized before hitting the database or AI, reducing accidental matches and limiting input length.",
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
      "For new words, ReadMor checks reference sites and asks Sarvam for a meaning, script, pronunciation and example. Follow the reference links to check the result.",
    tag: "AI Fallback",
  },
  {
    number: "05",
    icon: BookOpen,
    title: "Save for every future reader",
    description:
      "If the meaning fits, you’re done. Otherwise, request another meaning with an optional sentence. Save just the revised gloss to the existing word or keep it private.",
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
    <main className="mx-auto max-w-4xl px-6 py-10 sm:py-14">
      <header className="mb-10 flex items-start justify-between gap-4 border-b border-border pb-6">
        <div>
          <Link
            href="/"
            className="mb-2 inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-primary-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to dictionary
          </Link>
          <div className="eyebrow mb-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>ReadMor</span>
          </div>
          <h1 className="font-heading text-3xl font-medium leading-none tracking-tight text-foreground sm:text-5xl">
            How the Loop Works
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            A standard lookup checks shared reader memory first, falls back to Sarvam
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
              className="card flex gap-4 p-4 transition hover:border-primary/50 sm:p-6"
            >
              <div className="flex shrink-0 flex-col items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary-muted">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-[11px] font-medium text-subtle">
                  {step.number}
                </span>
              </div>

              <div className="min-w-0">
                <span className="badge-sm">{step.tag}</span>
                <h2 className="mt-2 font-heading text-xl font-medium leading-snug tracking-[-0.01em] text-foreground">
                  {step.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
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
