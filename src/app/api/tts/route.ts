import { NextRequest, NextResponse } from "next/server";
import { synthesizeWithBulbul } from "@/lib/sarvam";
import {
  checkRateLimit,
  getClientIp,
  sanitizeDictionaryInput,
  sanitizeLanguageCode,
} from "@/lib/security";

import { narrate } from "@/lib/narration";

export const maxDuration = 125;

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  if (!checkRateLimit(`tts:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { error: "Too many audio requests. Try again shortly." },
      { status: 429 },
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const example = body?.mode === "example";
    const text = sanitizeDictionaryInput(
      typeof body.text === "string" ? body.text : "",
      example ? 501 : 120,
    );
    const lang = sanitizeLanguageCode(body.language_code) || "en";

    if (!text) {
      return NextResponse.json(
        { error: "Missing text for audio." },
        { status: 400 },
      );
    }

    if (example) {
      if (text.length > 490 || /[\[\]]/.test(text))
        return NextResponse.json(
          { error: "Use plain text up to 490 characters." },
          { status: 400 },
        );
      const audio_url = await narrate(text, lang, body.tone, req.signal).catch(
        () => null,
      );
      if (audio_url) return NextResponse.json({ audio_url, narrated: true });
      if (req.signal.aborted) return new NextResponse(null, { status: 499 });
    }
    const res = await synthesizeWithBulbul(text, lang);
    return NextResponse.json(res);
  } catch (err) {
    const message = "Service unavailable. Please try again later.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
