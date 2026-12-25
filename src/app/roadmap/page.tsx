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
        heading: "Dictionary basics",
        items: [
          { done: true, text: "Clean, book-like dictionary interface with dark reading mode." },
          { done: true, text: "Instant answers from shared reader memory when a word has been searched before." },
          { done: true, text: "Smart AI explanations with meanings, pronunciations in English letters, and example sentences for new words." },
          { done: true, text: "Handwriting drawing pad so you can sketch characters you don't know how to type." },
          { done: true, text: "Recently discovered words feed and a moderator page to keep or remove entries." },
        ],
      },
      {
        heading: "Reading tools",
        items: [
          { done: true, text: "Turn sketched words on the drawing pad into searchable text automatically." },
          { done: true, text: "Request pronunciation audio with a browser voice fallback where available." },
          { done: true, text: "Translate meanings and examples into a supported language." },
          { done: true, text: "Paste the sentence from your book so the meaning matches the story." },
          { done: true, text: "Let readers upvote helpful meanings and add their own notes with no sign-up." },
          { done: true, text: "Dictionary checks in ten Indian languages and a short demo." },
        ],
      },
    ],
  },
  {
    badge: "Phase 2 · v1.1 preview",
    title: "Better Reading Habits",
    subtitle: "Helping readers remember new words and read together",
    groups: [
      {
        heading: "Books and practice",
        items: [
          { done: false, text: "Save words by book title and share mini word lists with friends or book clubs." },
          { done: false, text: "Match unambiguous native script and transliteration variants." },
          { done: false, text: "A space where bilingual readers can help define tricky or rare words." },
          { done: false, text: "A personal 'Saved Words' shelf with flashcard export for practice." },
        ],
      },
    ],
  },
  {
    badge: "Phase 3 · v2.0 preview",
    title: "Everywhere You Read",
    subtitle: "Bringing ReadMor beyond a single website",
    groups: [
      {
        heading: "Reading beyond the dictionary",
        items: [
          { done: false, text: "Look up selected text in supported browser readers, PDFs and articles." },
          { done: false, text: "Snap a photo of a book page and tap any unfamiliar word." },
          { done: false, text: "Show a badge on replies with three helpful votes from distinct reader cookies." },
          { done: false, text: "Open dictionary access so other reading apps can benefit from the community." },
        ],
      },
    ],
  },
];

export default function RoadmapPage() {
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
            <BookOpen className="h-3.5 w-3.5" />
            <span>ReadMor</span>
          </div>
          <h1 className="font-heading text-3xl font-medium leading-none tracking-tight text-foreground sm:text-5xl">
            Roadmap
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Checkmarks show hackathon demo features. Phases 2 and 3 are previews awaiting release validation.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <div className="space-y-8">
        {PHASES.map((phase) => (
          <section key={phase.title} className="card p-5 sm:p-6">
            <span className="inline-flex items-center rounded-lg bg-primary/15 px-3 py-1 text-xs font-medium text-primary-muted">
              {phase.badge}
            </span>
            <h2 className="mt-3 font-heading text-2xl font-medium leading-snug tracking-[-0.02em] text-foreground">
              {phase.title}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {phase.subtitle}
            </p>

            <div className="mt-5 space-y-5">
              {phase.groups.map((group) => (
                <div key={group.heading}>
                  <h3 className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.15em] text-subtle">
                    {group.heading}
                  </h3>
                  <ul className="space-y-2">
                    {group.items.map((item) => (
                      <li
                        key={item.text}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
                      >
                        {item.done ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-subtle" />
                        )}
                        <span className={item.done ? "text-foreground" : ""}>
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
