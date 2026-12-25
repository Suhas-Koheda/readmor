# ReadMor lookup flow

```mermaid
flowchart TD
    A[Enter or select a word] --> B{In dictionary?}
    B -- Yes --> C[Show existing meaning]
    B -- No --> D[Check references and ask Sarvam]
    D --> E[Store one word entry]
    E --> C
    C --> F{Does it fit?}
    F -- Yes --> G[Finish without another write]
    F -- No --> H[Ask for optional surrounding text]
    H --> I[Check references and suggest another sense]
    I --> J{Reader choice}
    J -- Keep private --> G
    J -- Try again --> H
    J -- Save --> K[Attach the short gloss to the existing word]
```

## Input and recognition

Readers can type a word, select text or draw a sketch. They can choose one of ten Indian languages or English, or leave detection to the model. The server trims input, strips control characters and checks language codes against an allowlist.

For drawings and page photos, `POST /api/ocr` calls `extractHandwritingWithDocumentAI()`. It uploads a PNG to Sarvam Document AI, polls the job and reads text blocks from the result. A recognized sketch starts a lookup. A page becomes editable text with tappable words. Local Tesseract recognition is available when the provider cannot read the image.

## Ask about a page

1. A photo opens as a local preview. The reader can drag a rectangle around a line or submit the whole page. The browser crops the image before recognition.
2. Readers can correct the recognized text, highlight a phrase or select a line. The block quote shows what will be sent. Without a selection, the assistant uses the whole passage up to 1,500 characters.
3. `POST /api/explain` sends the selected text, question and previous answer for follow-ups to Sarvam. The assistant replies in the chosen language. The route bypasses dictionary storage.
4. With **Read aloud** enabled, the browser requests speech for the answer and displays playback controls. Readers can turn off automatic speech and listen later.

## Standard and contextual lookups

1. For a standard search, `/api/lookup` normalizes the term and checks the shared dictionary. An exact miss triggers a paged scan for an unambiguous spelling variant. A hit increments the lookup count and returns `source: "db"`.
2. On a miss, the server requests reference excerpts using the term alone. Wiktionary and Wikipedia are enabled by default. Google Custom Search is optional. Only successful references are linked, and a manual Google search is available separately. Then `lookupWithSarvam()` calls the chat completions endpoint with `sarvam-105b` by default. It requests the native script, transliteration, English meaning, explanation and examples. Standard results enter the dictionary with `source: "sarvam"` in the API response.
3. If the reader asks for another sense, the server uses the existing definition as a hint and checks references again. Sarvam receives the optional sentence. The `source: "context"` response does not change the dictionary or counters. Confirming a save posts a `sense` contribution keyed by word ID and normalized short gloss. The surrounding text and detailed explanation are excluded.
4. Without an API key, new and contextual definitions are unavailable. The server does not save placeholder definitions.

## Optional actions

- `POST /api/translate` calls `translateWithMayura()` with `mayura:v1` for the English gloss and each example translation. Same-language requests return the original text.
- `POST /api/tts` calls `synthesizeWithBulbul()` with `bulbul:v3` for pronunciation. For examples, the same route first tries Sarvam’s latest TTS model when configured, with the selected reading tone and a language-specific or default narrator. Standard pronunciation is the fallback. If audio is unavailable, the browser attempts speech synthesis.
- Moderators use `/admin` to change entry sources, delete words and remove public contributions.

See [the provider implementation](src/lib/sarvam.ts) and [known limits](README.md#known-hackathon-limits).
