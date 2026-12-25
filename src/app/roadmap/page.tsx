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
    title: "Hackathon Launch",
    subtitle: "Making it effortless to look up unfamiliar words while reading Indian books",
    groups: [
      {
        heading: "Already Live",
        items: [
          { done: true, text: "Clean, book-like dictionary interface with dark reading mode." },
          { done: true, text: "Instant answers from shared reader memory when a word has been searched before." },
          { done: true, text: "Smart AI explanations with meanings, pronunciations in English letters, and example sentences for new words." },
          { done: true, text: "Handwriting drawing pad so you can sketch characters you don't know how to type." },
          { done: true, text: "Recently discovered words feed and a moderator page to keep or remove entries." },
        ],
      },
      {
        heading: "Coming Next (Days 2–5)",
        items: [
          { done: false, text: "Turn sketched words on the drawing pad into searchable text automatically." },
          { done: false, text: "Listen to natural pronunciation audio for every word." },
          { done: false, text: "Translate meanings and examples into your preferred Indian language." },
          { done: false, text: "Paste the sentence from your book so the meaning matches the story." },
          { done: false, text: "Let readers upvote helpful meanings and add their own notes with no sign-up." },
          { done: false, text: "Test across all 10 major Indian languages and record a short demo video." },
        ],
      },
    ],
  },
  {
    badge: "Phase 2 · v1.1",
    title: "Better Reading Habits",
    subtitle: "Helping readers remember new words and read together",
    groups: [
      {
        heading: "Planned",
        items: [
          { done: false, text: "Save words by book title and share mini word lists with friends or book clubs." },
          { done: false, text: "Automatically connect different spellings of the same word." },
          { done: false, text: "A space where bilingual readers can help define tricky or rare words." },
          { done: false, text: "A personal 'Saved Words' shelf with flashcard export for practice." },
        ],
      },
    ],
  },
  {
    badge: "Phase 3 · v2.0",
    title: "Everywhere You Read",
    subtitle: "Bringing ReadMor beyond a single website",
    groups: [
      {
        heading: "Future Vision",
        items: [
          { done: false, text: "Quick look-up while reading e-books, PDFs, or online articles." },
          { done: false, text: "Snap a photo of a book page and tap any unfamiliar word." },
          { done: false, text: "Trusted reader badges for helpful contributors." },
          { done: false, text: "Open dictionary access so other reading apps can benefit from the community." },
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
            What readers can use today, what we&apos;re building next, and our
            long-term vision for reading more books in Indian languages.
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
