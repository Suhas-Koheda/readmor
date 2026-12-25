import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, Circle } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

interface RoadmapItem {
  done: boolean;
  text: string;
}

interface Phase {
  badge: string;
  title: string;
  subtitle: string;
  groups: { heading: string; items: RoadmapItem[] }[];
}

const PHASES: Phase[] = [
  {
    badge: "Phase 1 · Dec 25–30, 2026",
    title: "Hackathon MVP",
    subtitle: "Sarvam AI Year-End Hackathon — Resolution 01: Read More Books",
    groups: [
      {
        heading: "Day 1 — Foundation & Cache-First Lookup (Done)",
        items: [
          { done: true, text: "Next.js 14 warm-paper editorial UI with search bar, quick picks, and recent feed." },
          { done: true, text: "Turso (SQLite), Supabase (Postgres), and local JSON DB adapter with normalized index." },
          { done: true, text: "Cache-first /api/lookup with lookup_count increment and live Sarvam 105B fallback." },
          { done: true, text: "HTML5 handwriting canvas modal (mouse/touch/stylus, undo, clear, pen size) + /api/ocr stub." },
          { done: true, text: "Mayura translate helper (mayura:v1) implemented in src/lib/sarvam.ts." },
          { done: true, text: "Live production deploy on Vercel backed by Turso." },
        ],
      },
      {
        heading: "Day 2 — Handwriting OCR & Multi-Product Sarvam Pipeline",
        items: [
          { done: false, text: "Wire live Sarvam Document AI into /api/ocr with baseline guide & edit-before-lookup." },
          { done: false, text: "Expose Mayura via /api/translate and a target-language picker on result cards." },
          { done: false, text: "Wire Bulbul TTS via /api/tts and enable the pronunciation speaker button." },
          { done: false, text: "Optional: Saaras voice input and Prism confidence gating on OCR results." },
        ],
      },
      {
        heading: "Day 3 — Reading Context & Language Depth",
        items: [
          { done: false, text: "Optional book-sentence context input so Sarvam 105B explains words in context." },
          { done: false, text: "Dialect / literary register tags (classical, colloquial, poetic, regional)." },
          { done: false, text: "End-to-end verification across all 10 supported Indian languages." },
        ],
      },
      {
        heading: "Day 4 — Community Contributions (Zero Login)",
        items: [
          { done: false, text: "Upvotes / 'Verify meaning' action on saved word cards." },
          { done: false, text: "Alternative community notes and optional anonymous contributor handle." },
          { done: false, text: "'Most looked up' feed alongside 'Recently discovered by readers'." },
        ],
      },
      {
        heading: "Day 5 — Polish, QA & Submission",
        items: [
          { done: false, text: "Mobile UX & accessibility polish across search, cards, and Draw canvas." },
          { done: false, text: "45–60s demo video and final README submission checklist." },
        ],
      },
    ],
  },
  {
    badge: "Phase 2 · Post-Hackathon v1.1",
    title: "Reader Retention & Community Depth",
    subtitle: "Helping readers remember words and build shared book glossaries",
    groups: [
      {
        heading: "Planned",
        items: [
          { done: false, text: "Per-book shareable mini-glossaries (tag words by book title)." },
          { done: false, text: "Duplicate merging & alias linking across native script and Romanized spellings." },
          { done: false, text: "Unsolved word queue where bilingual readers can directly define tricky words." },
          { done: false, text: "Personal 'Saved Words' shelf with CSV / Anki flashcard export." },
          { done: true, text: "Warm paper / dark reading mode toggle." },
        ],
      },
    ],
  },
  {
    badge: "Phase 3 · v2.0",
    title: "Scale & Ecosystem",
    subtitle: "Bringing ReadMor wherever Indic reading happens",
    groups: [
      {
        heading: "Vision",
        items: [
          { done: false, text: "Browser extension & mobile share-sheet for one-tap lookup." },
          { done: false, text: "Book-page photo tap-to-lookup mode." },
          { done: false, text: "Community moderation & verified contributor reputation." },
          { done: false, text: "Public read-only Dictionary API for other Indic reading apps." },
        ],
      },
    ],
  },
];

export default function RoadmapPage() {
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
            <BookOpen className="h-3.5 w-3.5" />
            <span>ReadMor</span>
          </div>
          <h1 className="font-serif text-4xl font-semibold tracking-tight text-ink-900 dark:text-paper-50">
            Roadmap
          </h1>
          <p className="mt-2 max-w-xl text-sm text-ink-500 dark:text-paper-300">
            What&apos;s live today, what&apos;s shipping next for the Sarvam AI
            Year-End Hackathon, and where ReadMor goes after.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <div className="space-y-8">
        {PHASES.map((phase) => (
          <section
            key={phase.title}
            className="rounded-2xl border border-paper-200 bg-white/85 p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
          >
            <span className="inline-block rounded-full bg-accent-terracotta/10 px-3 py-1 text-xs font-medium text-accent-terracotta">
              {phase.badge}
            </span>
            <h2 className="mt-3 font-serif text-2xl font-semibold text-ink-900 dark:text-paper-50">
              {phase.title}
            </h2>
            <p className="mt-1 text-sm text-ink-500 dark:text-paper-300">
              {phase.subtitle}
            </p>

            <div className="mt-5 space-y-5">
              {phase.groups.map((group) => (
                <div key={group.heading}>
                  <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink-500 dark:text-paper-300">
                    {group.heading}
                  </h3>
                  <ul className="space-y-2">
                    {group.items.map((item) => (
                      <li
                        key={item.text}
                        className="flex items-start gap-2.5 text-sm text-ink-700 dark:text-paper-200"
                      >
                        {item.done ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-sage" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-ink-300 dark:text-white/30" />
                        )}
                        <span className={item.done ? "text-ink-900 dark:text-paper-50" : ""}>
                          {item.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
