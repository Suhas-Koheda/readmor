# ReadMor

**ReadMor** is a crowdsourced Indian language reader dictionary built for the **Sarvam AI Year-End Hackathon** (*Read More Books* track).

When you encounter an unfamiliar word in a Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, or Punjabi book, ReadMor checks a shared community database first for an instant lookup. On a cache miss, it calls Sarvam AI to generate a structured definition, transliteration, and literary example—then caches the result so every future reader gets it instantaneously.

## Architecture (Day 1)

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS with a warm-paper editorial UI (`src/app/page.tsx`).
- **Cache-First Lookup API (`POST`/`GET /api/lookup`):**
  1. Normalizes the query (`normalizeTerm`).
  2. Queries the `words` table first. On hit, increments `lookup_count` and returns `{ source: "db", word }`.
  3. On miss, calls `lookupWithSarvam()` in `src/lib/sarvam.ts`, saves the structured entry to `words`, and returns `{ source: "sarvam", word }`.
- **Recent Words API (`GET /api/words`):** Returns recently discovered words for the homepage feed.
- **Database Layer (`src/lib/db.ts`):** Zero-config local JSON fallback (`.data/readmor-words.json`, pre-seeded with 3 sample words) for instant Day 1 development, plus built-in adapters for **Supabase (Postgres)** and **Turso (SQLite/libSQL)** controlled by environment variables.
  - Postgres / Supabase schema: `db/schema.sql`
  - SQLite / Turso schema: `db/schema.sqlite.sql`
- **Day 2 Stubs (`src/lib/sarvam.ts`):** Clean placeholders for:
  - Handwriting Canvas OCR (`extractHandwritingWithDocumentAI`)
  - Translation & Script Detection (`translateWithMayura`)
  - Pronunciation Audio (`synthesizeWithBulbul`)

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Paste your `SARVAM_API_KEY` into `.env.local`. (Without it, ReadMor still runs locally using a clearly labeled placeholder fallback so you can test the cache-first flow.)

3. **Optional — Connect Supabase or Turso:**
   - **Supabase:** Run `db/schema.sql` in the Supabase SQL Editor, then set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.
   - **Turso:** Apply `db/schema.sqlite.sql` to your database, then set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in `.env.local`.

4. **Start the dev server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## API Endpoints

| Route | Method | Description |
| --- | --- | --- |
| `/api/lookup?q=<word>` | `GET` / `POST` | Cache-first lookup. Returns `{ source: "db" \| "sarvam", word }`. |
| `/api/words?limit=12` | `GET` | Returns recent saved words and active DB backend name. |
