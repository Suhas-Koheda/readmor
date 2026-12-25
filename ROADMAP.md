# ReadMor Roadmap

**Sarvam AI Year-End Hackathon — Track: Resolution 01, Read More Books**

This roadmap reflects the exact state of the `readmor` repository as of **December 25, 2026**, separating what is already live from what is stubbed or planned next.

---

## Phase 1: Hackathon MVP (Dec 25 – 30, 2026)

### Day 1 — Foundation & Cache-First Lookup (Dec 25)
- [x] Next.js 14 (App Router, TypeScript, Tailwind CSS) project scaffold with warm-paper editorial UI (`src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`).
- [x] Database schemas for both Postgres/Supabase (`db/schema.sql`) and SQLite/Turso (`db/schema.sqlite.sql`) with `words` table and indexes.
- [x] Multi-backend DB adapter (`src/lib/db.ts`) supporting Supabase REST, Turso HTTP Pipeline, and zero-config local JSON fallback (`.data/readmor-words.json`).
- [x] Cache-first lookup endpoint (`GET`/`POST /api/lookup`) with `normalizeTerm()`, DB hit `lookup_count` increment, and `sarvam-105b` fallback insert.
- [x] Community feed endpoint (`GET /api/words`) and homepage "Recently discovered by readers" grid.
- [x] Live `translateWithMayura()` helper (`mayura:v1`) implemented in `src/lib/sarvam.ts` (not yet exposed via an API route or UI control).
- [x] HTML5 handwriting canvas modal (`src/components/DrawModal.tsx`) with pointer/touch/stylus drawing, undo, clear, and adjustable pen size.
- [x] `/api/ocr` endpoint stub wired to `extractHandwritingWithDocumentAI()`.
- [x] Production deployment live on Vercel (`https://readmor.vercel.app`) backed by Turso (`sarvam-hackathon-haas.aws-ap-south-1.turso.io`).

### Day 2 — Handwriting OCR & Multi-Product Sarvam Pipeline (Dec 26)
- [ ] Wire `extractHandwritingWithDocumentAI()` in `src/lib/sarvam.ts` to live **Sarvam Document AI** so `/api/ocr` returns real recognized text from canvas sketches.
- [ ] Add a subtle script baseline guide inside `src/components/DrawModal.tsx` and allow manual edit/confirmation of recognized text before lookup.
- [ ] Expose `translateWithMayura()` via a new `/api/translate` route and UI target-language picker for translating meanings/examples across Indian languages.
- [ ] Wire `synthesizeWithBulbul()` in `src/lib/sarvam.ts` to live **Sarvam Bulbul** TTS, expose `/api/tts`, and enable the pronunciation speaker button in `src/app/page.tsx`.
- [ ] Optional: add **Saaras** voice-input lookup button and **Prism** confidence gating on OCR results.

### Day 3 — Reading Context & Language Depth (Dec 27)
- [ ] Add optional "book sentence context" input on the search bar so `sarvam-105b` explains the word *in the exact context of the sentence being read*.
- [ ] Add optional dialect / literary register tags (e.g., classical, colloquial, poetic, regional) to the `words` table and result card.
- [ ] Verify end-to-end lookups across all 10 supported language codes (`te`, `hi`, `ta`, `kn`, `ml`, `bn`, `mr`, `gu`, `pa`, `en`).

### Day 4 — Community Contributions (Zero Login) (Dec 28)
- [ ] Add upvotes / "Verify meaning" action on word cards (`POST /api/words/[id]/verify`).
- [ ] Add alternative community notes / reader explanations so bilingual readers can enrich AI-generated definitions.
- [ ] Add optional anonymous contributor handle (stored in `localStorage`) displayed alongside community notes.
- [ ] Surface "Most looked up" alongside "Recently discovered by readers".

### Day 5 — Polish, QA & Submission (Dec 29 – 30)
- [ ] Mobile UX & accessibility pass across search, result card, and handwriting canvas.
- [ ] Final production smoke test on `https://readmor.vercel.app` (cold cache miss via `sarvam-105b` + repeat cache hit from Turso).
- [ ] Record a crisp 45–60s demo video showing: draw/search → Sarvam AI fallback → instant community DB cache hit → TTS/translation.
- [ ] Final `README.md` setup polish and hackathon submission checklist.

---

## Phase 2: Reader Retention & Community Depth (Post-Hackathon v1.1)

- [ ] **Per-book shareable mini-glossaries:** Tag words with a book title and generate a shareable link for book clubs or fellow readers.
- [ ] **Duplicate merging & alias linking:** Link native script, Romanized, and fuzzy spellings to a single canonical `words` entry.
- [ ] **Unsolved word queue:** Let bilingual readers browse low-confidence or flagged lookups and directly submit better definitions.
- [ ] **Personal "Saved Words" shelf:** Client-side bookmarking (`localStorage` / anonymous) with CSV and Anki flashcard export.
- [ ] **Reading theme toggle:** Warm sepia and dark reading modes for nighttime book reading.

---

## Phase 3: Scale & Ecosystem (v2.0)

- [ ] **Browser extension & mobile share-sheet:** One-tap lookup while reading e-books, PDFs, or web articles.
- [ ] **Book-page photo tap-to-lookup mode:** Upload or snap a page photo and tap any unfamiliar word.
- [ ] **Community moderation & contributor reputation:** Flagging workflow, edit history, and verified contributor badges.
- [ ] **Public read-only Dictionary API:** Rate-limited JSON endpoint for other Indic reading apps and community tools.
