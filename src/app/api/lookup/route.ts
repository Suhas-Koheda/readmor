import { references } from "@/lib/references";
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  findWordByNormalized,
  incrementLookupCount,
  insertWord,
  findSpelling,
} from "@/lib/db";
import { lookupWithSarvam } from "@/lib/sarvam";
import { LookupResponse, normalizeTerm } from "@/lib/types";
import {
  checkRateLimit,
  getClientIp,
  sanitizeDictionaryInput,
  sanitizeLanguageCode,
} from "@/lib/security";

async function handleLookup(
  req: NextRequest,
  rawTerm: string,
  languageHint?: string,
  rawContext?: string,
  refine = false,
) {
  const ip = getClientIp(req.headers);
  if (!checkRateLimit(`lookup:${ip}`, 25, 60_000)) {
    return NextResponse.json(
      { error: "Too many lookups. Please wait a minute and try again." },
      { status: 429 },
    );
  }

  const trimmed = sanitizeDictionaryInput(rawTerm, 120);
  const safeLang = sanitizeLanguageCode(languageHint);
  const normalized = normalizeTerm(trimmed);

  if (!normalized) {
    return NextResponse.json(
      { error: "Please enter a word or phrase to look up." },
      { status: 400 },
    );
  }

  // 1. Check cache (database) first
  const safeContext = rawContext
    ? sanitizeDictionaryInput(rawContext, 300)
    : undefined;
  const cached =
    (await findWordByNormalized(normalized, safeLang)) ??
    (await findSpelling(normalized, safeLang));
  if (cached && !safeContext && !refine) {
    const updated = (await incrementLookupCount(cached.id)) ?? {
      ...cached,
      lookup_count: cached.lookup_count + 1,
    };
    const payload: LookupResponse = {
      source: "db",
      word: updated,
    };
    return NextResponse.json(payload);
  }

  // 2. Cache miss -> fall back to Sarvam AI
  const sources = await references(trimmed, safeLang);
  const links = sources.map(({ title, url }) => ({ title, url }));
  const sarvamResult = await lookupWithSarvam(
    trimmed,
    safeLang,
    safeContext,
    sources.map((s) => s.snippet),
    cached?.short_meaning,
  );

  // 3. Persist into words table for future readers
  const entry = {
    term: trimmed,
    normalized_term: normalized,
    language_code: sarvamResult.language_code,
    script_text: sarvamResult.script_text,
    transliteration: sarvamResult.transliteration,
    short_meaning: sarvamResult.short_meaning,
    detailed_explanation: sarvamResult.detailed_explanation,
    examples_json: sarvamResult.examples,
    audio_url: sarvamResult.audio_url,
    source: "sarvam-ai" as const,
  };
  if (safeContext || refine) {
    return NextResponse.json({
      source: "context",
      references: links,
      word: {
        ...entry,
        id: randomUUID(),
        lookup_count: 0,
        created_at: new Date().toISOString(),
      },
    });
  }
  const saved = await insertWord(entry);

  const payload: LookupResponse = {
    source: "sarvam",
    word: saved,
    references: links,
  };

  return NextResponse.json(payload);
}

export async function GET(req: NextRequest) {
  try {
    const term =
      req.nextUrl.searchParams.get("q") ||
      req.nextUrl.searchParams.get("term") ||
      "";
    const lang = req.nextUrl.searchParams.get("lang") || undefined;
    return await handleLookup(req, term, lang);
  } catch (err) {
    const message = "Service unavailable. Please try again later.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const term =
      typeof body.term === "string"
        ? body.term
        : typeof body.q === "string"
          ? body.q
          : "";
    const lang =
      typeof body.language_code === "string" && body.language_code.trim()
        ? body.language_code.trim()
        : undefined;
    const contextSentence =
      typeof body.context_sentence === "string"
        ? body.context_sentence
        : undefined;
    return await handleLookup(
      req,
      term,
      lang,
      contextSentence,
      body.refine === true,
    );
  } catch (err) {
    const message = "Service unavailable. Please try again later.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
