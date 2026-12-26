# ReadMor

ReadMor is a shared dictionary and reading companion for Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil and Telugu. English is also available. The interface uses DM Sans, JetBrains Mono and script-specific Noto fonts.

[Open ReadMor](https://readmor.vercel.app) · [Watch the 52-second submission demo](https://readmor.vercel.app/readmor-demo.mp4) · [Roadmap and preview status](ROADMAP.md) · [Lookup flow](AGENTIC_LOOP.md)

## Sarvam integrations

These four integrations use live endpoints with a configured API key. The automated suite uses a local fixture. See [the provider client](src/lib/sarvam.ts) and [API routes](src/app/api).

- [x] **Sarvam 105B** provides standard and sentence-specific definitions through `/api/lookup`. The model is configurable.
- [x] **Document AI** reads handwriting and page images through `/api/ocr`.
- [x] **Sarvam Translate** uses Mayura `mayura:v1` through `/api/translate` for glosses and example translations.
- [x] **Bulbul** uses `bulbul:v3` through `/api/tts` for pronunciation.

## Run locally

Use Node.js 20 or 22 and npm. Run `npm ci` and `npm run dev`, then open [ReadMor](http://localhost:3000). The development and production build scripts copy the OCR worker, WebAssembly and language models into the ignored public/ocr directory. These assets must be served with the app.

Copy .env.example to .env.local for provider access. Keep secrets on the server.

| Setting | Purpose |
| --- | --- |
| SARVAM_API_KEY | New definitions, sentence context, speech, translation and document recognition |
| SARVAM_READER_MODEL | Optional private server setting for Sarvam’s latest TTS model. Set only on accounts with access. Keep the identifier out of public configuration and logs. |
| SARVAM_MODEL | Dictionary model, default sarvam-105b |
| SARVAM_CHAT_MODEL | Passage explanations, revised meanings and fallback for truncated definitions, default sarvam-105b-conversations |
| SARVAM_API_BASE_URL | Provider base URL, default https://api.sarvam.ai |
| GOOGLE_SEARCH_KEY and GOOGLE_SEARCH_CX | Optional Google Custom Search credentials for server-side references. The manual Google search link works without credentials. |
| ADMIN_PASSWORD | Enables /admin and authenticated moderation requests |
| SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY | Postgres storage. Apply db/schema.sql in Supabase |
| TURSO_DATABASE_URL and TURSO_AUTH_TOKEN | libSQL storage. Run npm run db:setup to create missing tables and indexes |
| READMOR_DATA_DIR | Optional directory for local JSON files, default .data |

Storage priority is Supabase, Turso, then local files. The local backend seeds three entries and is intended for single-process development. Use a persistent database for hosting. Existing installations need the contributions schema before enabling the reader board. Without a provider key, cached words, community posts, shelf features and local OCR still work. No placeholder definitions are saved.

## Reader workflows

- Search a word or draw it. A standard lookup checks the normalized term, then unambiguous script and Romanized variants, then Sarvam. Variants fold Latin diacritics and common long vowels. Similar spellings can have different meanings. Choose a language to narrow matches.
- Use **Meaning in** to switch languages on the same result. The dropdown separates saved dictionary meanings from new language lookups. The recent feed groups normalized spellings into one card. Saved words group by spelling within each book. Examples, discussions and pronunciation remain specific to the chosen language.
- Choose **Yes, it fits** to finish without another write. Choose **Try another meaning** to add optional surrounding text or request another sense without it. The assistant checks Wiktionary, Wikipedia and optionally Google using the word alone. Available reference links appear below the result. These are supporting materials and may not establish the exact sense.
- Review the proposed gloss. **Keep private** ends the session without publishing it. **Save this meaning** attaches only the short gloss to the existing entry as a reader submission. The original definition stays intact. Repeated submissions of the same normalized gloss are deduplicated.
- Use the speaker button for Bulbul v3 audio. Use **Read sentence** for natural, happy or whispered examples with Sarvam’s latest TTS model. If unavailable, examples use the standard voice. Browser speech is a fallback when installed. Translation uses the English gloss and each example’s English translation.
- Open **Read a page** to paste a passage or select a page photo. Select the script above for local recognition. Images under the upload limit go to Sarvam Document AI first. The local Tesseract fallback defaults to English and is best for print. Drag a box on the photo before submitting to send only that area. Correct the recognized text, highlight a phrase or choose a line, then ask for an explanation or follow-up in your preferred language. Read aloud is enabled by default. The assistant sends the selection, question and previous answer to Sarvam without storing the conversation. Tapping a word still performs a standard dictionary lookup.
- To look up selections from browser articles, PDFs and e-book viewers, download the extension under **Read a page**. Extract the ZIP, load the folder as an unpacked extension, and click the extension once on the ReadMor site you trust. Use the context menu on selected text. Viewer support varies. The extension uses no persistent access to page content.
- Save words with an optional book title. Filter **Saved words** before sharing. Links contain a snapshot in the URL fragment. Anyone who receives the link can see those entries. Export a two-column UTF-8 TSV for flashcards, with the word on the front and meaning on the back.
- Post public notes on standard definitions or request a definition in **Ask readers**. Helpful votes are counted once per anonymous browser cookie per target. Three distinct helpful votes on a reply earn a contributor badge on that reply. This is a community signal, not proof of identity. The moderator can review entries and remove public contributions at /admin.

## API

| Route | Method | Behavior |
| --- | --- | --- |
| /api/lookup?q=संगम&lang=hi | GET or POST | POST accepts term, language_code and optional context_sentence. Set refine to true to ask for a different sense without a sentence. Sources are db, sarvam and context |
| /api/words?limit=12 | GET | Recent entries, up to 50. Add grouped=1 for one group per normalized word or grouped=1&term=संगम for one word across languages |
| /api/ocr | POST | PNG data URL in image, optional language_code and page boolean |
| /api/translate | POST | text, source_lang and target_lang |
| /api/tts | POST | text and language_code, optional example mode and tone |
| /api/explain | POST | passage (up to 1,500 characters), optional question, previous answer and language |
| /api/community?topic=board | GET or POST | Board or word ID. GET issues a reader cookie. POST accepts kind, content, lang and parent as applicable |
| /api/dictionary?q=संगम&lang=hi | GET | Public CORS JSON with community words and reader answers. Omit q for recent results. No AI requests or counter changes |
| /api/admin/words | GET, PATCH or DELETE | Requires x-admin-key. Verify credentials, change source or delete by id |
| /api/community?topic=admin | GET or DELETE | Requires x-admin-key. List or remove posts by id |

Public dictionary answers are user-submitted. The API omits private shelves, reader identifiers, book sentences and individual votes.

## Known hackathon limits

- Rate limits live in memory per server instance and reset on restart. Multiple instances need a shared limiter.
- After an exact miss, spelling matching scans dictionary rows in pages of 500. Cost grows with dictionary size. An indexed alias table is the next scaling step.
- Discussions use the latest 1,000 records per topic, including votes. Badges reflect browser cookies and can change as votes leave that window.
- The browser shortcut requires a viewer that exposes selection menus. PDF and e-book viewer compatibility still needs field testing.

## Supabase access

The browser calls Next.js routes. Server-side [word queries](src/lib/db.ts) and [community queries](src/lib/community.ts) use the same `supabaseHeaders()` helper with the service-role JWT. Keep this key server-only. The [Postgres schema](db/schema.sql) enables row-level security on both tables and defines no browser policies. The service role can bypass RLS under [Supabase’s key model](https://supabase.com/docs/guides/api/api-keys). Review existing grants and policies before applying this schema to a database shared with other clients.

The [SQLite schema](db/schema.sqlite.sql) has the same application columns and indexes. SQLite stores identifiers, timestamps and example JSON as text. Access goes through the server using the Turso token.

## Verification

Run `npm run build`, then `npm test` and `npm run lint`. The test starts a temporary production server with a local provider fixture and isolated files. It exercises ten language inputs, caching, context isolation, spelling, audio, translation, OCR polling, notes, voting, the public API and moderation. The lint script runs TypeScript checks. Run `npm start` to serve the build.

See [the roadmap](ROADMAP.md) for scope. The extension source is in extension/. Regenerate its archive with `python3 -m zipfile -c public/readmor-extension.zip extension/*`.
