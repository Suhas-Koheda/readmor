import { NextRequest, NextResponse } from "next/server";
import { synthesizeWithBulbul } from "@/lib/sarvam";
import {
  checkRateLimit,
  getClientIp,
  sanitizeDictionaryInput,
  sanitizeLanguageCode,
} from "@/lib/security";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  if (!checkRateLimit(`tts:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { error: "Too many audio requests. Try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const text = sanitizeDictionaryInput(
      typeof body.text === "string" ? body.text : "",
      120
    );
    const lang = sanitizeLanguageCode(body.language_code) || "en";

    if (!text) {
      return NextResponse.json({ error: "Missing text for audio." }, { status: 400 });
    }

    const res = await synthesizeWithBulbul(text, lang);
    return NextResponse.json(res);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Audio synthesis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
