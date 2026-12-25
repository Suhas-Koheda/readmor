import { NextRequest, NextResponse } from "next/server";
import { translateWithMayura } from "@/lib/sarvam";
import {
  checkRateLimit,
  getClientIp,
  sanitizeDictionaryInput,
  sanitizeLanguageCode,
} from "@/lib/security";

const LANG_TO_BCP47: Record<string, string> = {
  te: "te-IN",
  hi: "hi-IN",
  ta: "ta-IN",
  kn: "kn-IN",
  ml: "ml-IN",
  bn: "bn-IN",
  mr: "mr-IN",
  gu: "gu-IN",
  pa: "pa-IN",
  od: "od-IN",
  en: "en-IN",
};

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  if (!checkRateLimit(`translate:${ip}`, 25, 60_000)) {
    return NextResponse.json(
      { error: "Too many translation requests. Try again shortly." },
      { status: 429 },
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const text = sanitizeDictionaryInput(
      typeof body.text === "string" ? body.text : "",
      300,
    );
    const sourceCode = sanitizeLanguageCode(body.source_lang) || "en";
    const targetCode = sanitizeLanguageCode(body.target_lang) || "hi";

    if (!text) {
      return NextResponse.json(
        { error: "Missing text to translate." },
        { status: 400 },
      );
    }

    if (sourceCode === targetCode)
      return NextResponse.json({ translated_text: text });
    const res = await translateWithMayura(
      text,
      LANG_TO_BCP47[sourceCode] || "en-IN",
      LANG_TO_BCP47[targetCode] || "hi-IN",
    );

    if (res.stub)
      return NextResponse.json(
        { error: "Translation unavailable." },
        { status: 503 },
      );
    return NextResponse.json(res);
  } catch (err) {
    const message = "Service unavailable. Please try again later.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
