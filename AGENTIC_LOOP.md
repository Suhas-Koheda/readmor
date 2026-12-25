# ReadMor Agentic Lookup Loop

ReadMor uses a **cache-first, multi-step AI loop** designed to make Indian-language book reading fast, accurate, and community-powered.

## Step-by-Step Flow

1. **Input & Language Hint**
   - The reader either types a word or sketches it on the handwriting `<canvas>` (`DrawModal`).
   - They can select a specific language (Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, or English) or leave it on **Auto-detect**.
   - Input is cleaned and sanitized (`sanitizeDictionaryInput` + `sanitizeLanguageCode`) to remove control characters and prevent prompt injection.

2. **Handwriting Recognition (Day 2 Upgrade)**
   - If the word was sketched, `POST /api/ocr` forwards the PNG image (and optional language hint) to Sarvam Document AI to convert it into text before lookup.

3. **Community Memory Check (Cache First)**
   - `normalizeTerm()` strips punctuation/whitespace and checks the shared `words` table first (Turso / Supabase / local JSON).
   - **Cache Hit:** Increments `lookup_count` and returns the saved entry instantaneously (`source: "db"`), with zero AI cost.

4. **Sarvam 105B Reasoning Fallback (Cache Miss)**
   - On a miss, `lookupWithSarvam()` calls `sarvam-105b` with strict JSON instructions and the reader's language hint.
   - The model identifies/confirms the language, native script, transliteration, concise meaning, literary explanation, and example sentences.
   - All returned fields are length-capped and sanitized before storage.

5. **Persist & Grow the Dictionary**
   - The new entry is saved into the `words` table so the *next* reader who searches that word gets an instant cache hit.

6. **Optional Enrichment & Moderation**
   - **Translation:** `translateWithMayura()` (`mayura:v1`) supports translating meanings and examples into any Indian language.
   - **Audio (Day 2):** `synthesizeWithBulbul()` will add natural pronunciation audio.
   - **Human-in-the-loop Moderation:** Moderators use `/admin` to verify/promote entries as `community` meanings or delete noisy/incorrect entries.
