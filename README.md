# ReadMor

**ReadMor** is a crowdsourced Indian language reader dictionary built for the **Sarvam AI Year-End Hackathon** (*Resolution 01 — Read More Books*).

When you encounter an unfamiliar word in a Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, or Punjabi book, ReadMor checks a shared community database first for an instant lookup. On a cache miss, it calls **Sarvam 105B** to generate a structured definition, transliteration, and literary example—then caches the result so every future reader gets it instantaneously.

- **Live Demo:** https://readmor.vercel.app
- **Roadmap:** [ROADMAP.md](./ROADMAP.md)
- **Agentic Loop:** [AGENTIC_LOOP.md](./AGENTIC_LOOP.md) (also visual at `/how-it-works`)

## Architecture (Current State)

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS with a warm-paper editorial UI (`src/app/page.tsx`).
- **Handwriting Canvas (`src/components/DrawModal.tsx`):** Lightweight HTML5 `<canvas>` modal with mouse/touch/stylus support, undo, clear, and pen-size slider. Submits PNG data to `POST /api/ocr` (currently stubbed pending live Document AI wiring).
- **Cache-First Lookup API (`GET`/`POST /api/lookup`):**
  1. Normalizes the query (`normalizeTerm`).
  2. Queries the `words` table first. On hit, increments `lookup_count` and returns `{ source: "db", word }`.
  3. On miss, calls `lookupWithSarvam()` in `src/lib/sarvam.ts` (`sarvam-105b`), inserts the entry into `words`, and returns `{ source: "sarvam", word }`.
- **Recent Words API (`GET /api/words`):** Returns recently discovered words and the active DB backend (`turso`, `supabase`, or `local`).
- **Database Layer (`src/lib/db.ts`):**
  - **Turso (SQLite/libSQL):** active via `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` (`db/schema.sqlite.sql`).
  - **Supabase (Postgres):** supported via `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (`db/schema.sql`).
  - **Local fallback:** zero-config `.data/readmor-words.json` pre-seeded with 3 sample words.

## Sarvam Products Used

| Product | Status in Repo | Where |
| --- | --- | --- |
| **Sarvam 105B** (`sarvam-105b`) | **Live** | `lookupWithSarvam()` in `src/lib/sarvam.ts` called by `/api/lookup` |
| **Mayura** (`mayura:v1`) | **Helper implemented** (no API route/UI yet) | `translateWithMayura()` in `src/lib/sarvam.ts` |
| **Document AI** | **Stubbed** | `extractHandwritingWithDocumentAI()` in `src/lib/sarvam.ts` called by `/api/ocr` |
| **Bulbul (TTS)** | **Stubbed** (UI button disabled) | `synthesizeWithBulbul()` in `src/lib/sarvam.ts` |

## Roadmap Summary

- **Phase 1 — Hackathon MVP (Dec 25–30, 2026):** Live cache-first lookup & Turso/Vercel deploy (done), handwriting OCR + Mayura UI + Bulbul TTS (Day 2), book-sentence context & register tags (Day 3), zero-login community upvotes/notes (Day 4), QA & demo video (Day 5).
- **Phase 2 — Reader Retention (v1.1):** Per-book mini-glossaries, fuzzy/alias merging, unsolved word queue, saved words shelf with CSV/Anki export, sepia/dark mode.
- **Phase 3 — Scale & Ecosystem (v2.0):** Browser extension/share-sheet, book-page photo tap-to-lookup, moderation/reputation, public read-only Dictionary API.

See the full checklist in [ROADMAP.md](./ROADMAP.md).

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Fill in `.env.local`:
   - `SARVAM_API_KEY` — required for live `sarvam-105b` lookups (without it, a clearly labeled placeholder entry is cached locally).
   - `SARVAM_MODEL` — defaults to `sarvam-105b`.
   - `SARVAM_API_BASE_URL` — defaults to `https://api.sarvam.ai`.
   - Optional **Turso:** `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` (apply `db/schema.sqlite.sql`).
   - Optional **Supabase:** `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (apply `db/schema.sql`).

3. **Start the dev server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## API Endpoints

| Route | Method | Status | Description |
| --- | --- | --- | --- |
| `/api/lookup?q=<word>` | `GET` / `POST` | Live | Cache-first lookup. Returns `{ source: "db" \| "sarvam", word }`. |
| `/api/words?limit=12` | `GET` | Live | Returns recent saved words and active DB backend name. |
| `/api/ocr` | `POST` | Stub | Accepts canvas PNG data and calls `extractHandwritingWithDocumentAI()`. |
