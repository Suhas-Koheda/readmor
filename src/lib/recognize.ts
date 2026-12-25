const models: Record<string, string> = {
  hi: "hin",
  ta: "tam",
  te: "tel",
  kn: "kan",
  ml: "mal",
  mr: "mar",
  pa: "pan",
  bn: "ben",
  gu: "guj",
  od: "ori",
  en: "eng",
};
export async function recognize(image: string, lang: string, page = false) {
  if (image.length <= 4000000) {
    try {
      const response = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image, language_code: lang, page }),
        signal: AbortSignal.timeout(25000),
      });
      const data = await response.json();
      if (response.ok && data.text?.trim()) return String(data.text).trim();
    } catch {
      /* Try the local script model below. */
    }
  }
  const { createWorker, PSM } = await import("tesseract.js");
  const worker = await createWorker(models[lang] || "eng", 1, {
    workerPath: "/ocr/worker.min.js",
    corePath: "/ocr",
    langPath: "/ocr",
    workerBlobURL: false,
  });
  try {
    await worker.setParameters({
      tessedit_pageseg_mode: page ? PSM.AUTO : PSM.SINGLE_WORD,
    });
    const { data } = await worker.recognize(image);
    if (data.confidence < 30) return "";
    return data.text.trim();
  } finally {
    await worker.terminate();
  }
}
