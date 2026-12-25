# ReadMor launch film — X landscape cut

A 1280×720, 30 fps animated product film. It shows the app's eleven supported languages together in one held shot, then follows a single reading moment through lookup, photo selection, explanation, listening, and saving.

## Build

1. Install Python 3.10+, Pillow, NumPy, and FFmpeg.
2. Clone [Cinetic](https://github.com/Leonxlnx/cinetic) separately. This project uses its `motion.sweep` timing primitive; the upstream repository is not bundled here.
3. Set `CINETIC_ROOT` to that checkout.
4. Put the approved Sarvam-generated narration WAV at `voice.wav` (or set up the API key and model privately and generate a replacement from the film script below). Never commit an API key.
5. Run `python3 build.py`; it writes `readmor-launch-x.mp4`.
6. To add an optional licensed or original instrumental bed, mix it under the voice with FFmpeg and keep narration clear. The delivered cut uses a separately generated subtle instrumental bed, mixed at low level.

## Narration

One unfamiliar word can pull you out of a story. ReadMor brings meanings, pronunciation and examples together. Explore English and ten Indian languages in one place. Switch languages without losing the story. Photograph a page, select a line, and ask ReadMor to explain it. Ask a follow-up, listen, and try another meaning with more context. Save words by book, share a glossary, or export flashcards. ReadMor. Understand every word. Stay with the story.

## Production notes

- Colors and product terminology follow the ReadMor project design system.
- The UI is a motion-design reconstruction of ReadMor capabilities, not a literal screen recording. Book copy is original placeholder text.
- Narration is generated with Sarvam text-to-speech in a warm Indian English voice. The instrumental backing was generated for this film and contains no sampled song.
- The Noto Sans regional fonts are from the project’s existing `@fontsource/noto-sans-*` dependencies and retain their respective SIL Open Font Licenses in `fonts/`.
- H.264 video, AAC audio, landscape composition suitable for X/Twitter.
