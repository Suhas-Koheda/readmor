import { BookOpen, ScanText, Users, Bookmark } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

const tools = [
  ["dictionary", "Dictionary", BookOpen],
  ["page", "Read a page", ScanText],
  ["shelf", "Saved words", Bookmark],
  ["board", "Ask readers", Users],
] as const;
export type Tool = (typeof tools)[number][0];

export function ReaderHeader({
  active,
  select,
}: {
  active: Tool;
  select: (tool: Tool) => void;
}) {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between px-5 sm:px-8 py-4 gap-3">
        <button
          onClick={() => select("dictionary")}
          className="flex gap-2 items-center font-bold text-2xl tracking-tight"
        >
          <svg
            viewBox="0 0 40 36"
            width="37"
            height="34"
            aria-hidden="true"
            fill="currentColor"
            className="text-primary"
          >
            <path d="M1 8 Q10 8 18 16 V34 Q10 27 1 27Z M39 8 Q30 8 22 16 V34 Q30 27 39 27Z" />
            <path d="M7 2 Q14 3 19 10 V13 Q13 7 7 6ZM33 2 Q26 3 21 10 V13 Q27 7 33 6Z" />
          </svg>
          ReadMor
        </button>
        <nav
          aria-label="Reader tools"
          className="reader-nav order-last md:order-none"
        >
          {tools.map(([value, title, Icon]) => (
            <button
              key={value}
              aria-pressed={active === value}
              onClick={() => select(value)}
            >
              <Icon size={17} />
              {title}
            </button>
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}

export function DictionaryIntro() {
  return (
    <div className="dictionary-intro">
      <svg
        aria-hidden="true"
        viewBox="0 0 320 90"
        width="270"
        className="mx-auto mb-4 text-primary"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
      >
        {[1, -1].map((side) => (
          <g key={side} transform={"translate(160 0) scale(" + side + " 1)"}>
            <path
              fill="currentColor"
              stroke="none"
              d="M0 77Q27 53 75 56L82 62Q38 60 0 82Z"
            />
            {Array.from({ length: 9 }, (_, i) => (
              <path
                key={i}
                strokeWidth="1.65"
                d={`M0 77 Q${13 + i * 2} ${19 + i * 4} ${33 + i * 5} ${8 + i * 5.5} L${35 + i * 5} ${14 + i * 5.5}`}
              />
            ))}
            <path d="M87 54h24m-35-9h15M8 20l3-8M0 16V4" opacity=".7" />
            <circle cx="121" cy="54" r="2" fill="currentColor" />
          </g>
        ))}
        <g fontSize="21" fill="currentColor" stroke="none">
          <text x="70" y="32" transform="rotate(-13 70 32)">
            अ
          </text>
          <text x="233" y="28" transform="rotate(13 233 28)">
            క
          </text>
          <text x="17" y="48" opacity=".7">
            அ
          </text>
          <text x="291" y="48" opacity=".7">
            ক
          </text>
        </g>
      </svg>
      <h1 className="text-[clamp(2rem,5vw,3.5rem)] leading-[1.04] tracking-tight font-medium">
        Every word <span className="text-primary-muted">in context.</span>
      </h1>
      <p className="mt-4 text-muted-foreground sm:text-lg">
        Explore meanings, pronunciation and examples in ten Indian languages.
      </p>
    </div>
  );
}
