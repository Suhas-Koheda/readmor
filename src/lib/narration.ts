const voices: Record<string, string> = {
  hi: "simran_hi_narration",
  en: "shubh_en_narration",
  bn: "bimal_bn_suspense",
  mr: "mrunal_mr_narration",
  ta: "gokul_ta_narration",
  te: "kavitha_te_narration",
  kn: "suchitra_kn_narration",
  pa: "harpreet_pa_narration",
};

// Generic narration voice for languages without a dedicated speaker.
export async function narrate(
  text: string,
  lang: string,
  tone: string,
  signal: AbortSignal,
) {
  const model = process.env.SARVAM_READER_MODEL?.trim();
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!model || !key) return null;
  const tag = tone === "happy" || tone === "whisper" ? "<" + tone + ">" : "";
  const base = process.env.SARVAM_API_BASE_URL || "https://api.sarvam.ai";
  const response = await fetch(base + "/text-to-speech", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.any([signal, AbortSignal.timeout(90000)]),
    headers: {
      "Content-Type": "application/json",
      "api-subscription-key": key,
    },
    body: JSON.stringify({
      model,
      text: tag + text,
      language_code: lang + "-IN",
      speaker: voices[lang] || voices.en,
      output_audio_codec: "wav",
    }),
  });
  if (!response.ok) return null;
  const data = await response.json();
  if (data.warnings?.length)
    console.warn("Narration warnings", {
      requestId: data.request_id,
      count: data.warnings.length,
    });
  const audio = data.audios?.[0];
  return typeof audio === "string" && audio
    ? "data:audio/wav;base64," + audio
    : null;
}
