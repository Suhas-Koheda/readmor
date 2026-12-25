export type SupportedLanguageCode =
  | "te"
  | "hi"
  | "ta"
  | "kn"
  | "ml"
  | "bn"
  | "mr"
  | "gu"
  | "pa"
  | "od"
  | "en";

export interface WordExample {
  sentence: string;
  transliteration?: string;
  translation: string;
}

export interface WordRecord {
  id: string;
  term: string;
  normalized_term: string;
  language_code: SupportedLanguageCode | string;
  script_text: string;
  transliteration: string;
  short_meaning: string;
  detailed_explanation: string;
  examples_json: WordExample[];
  audio_url: string | null;
  source: "community" | "sarvam-ai";
  lookup_count: number;
  created_at: string;
}

export interface LookupResponse {
  source: "db" | "sarvam" | "context";
  word: WordRecord;
  notice?: string;
  references?: { title: string; url: string }[];
}

export const LANGUAGE_LABELS: Record<string, string> = {
  te: "Telugu",
  hi: "Hindi",
  ta: "Tamil",
  kn: "Kannada",
  ml: "Malayalam",
  bn: "Bengali",
  mr: "Marathi",
  gu: "Gujarati",
  pa: "Punjabi",
  od: "Odia",
  en: "English",
};

export function normalizeTerm(input: string): string {
  return input
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, "");
}
