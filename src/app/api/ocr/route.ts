import { NextRequest, NextResponse } from "next/server";
import { extractHandwritingWithDocumentAI } from "@/lib/sarvam";
import {
  checkRateLimit,
  getClientIp,
  sanitizeLanguageCode,
} from "@/lib/security";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  if (!checkRateLimit(`ocr:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Too many handwriting requests. Please wait a minute." },
      { status: 429 },
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const image = typeof body.image === "string" ? body.image : "";
    const lang = sanitizeLanguageCode(
      typeof body.language_code === "string" ? body.language_code : undefined,
    );

    if (
      image.length > 4000000 ||
      !/^data:image\/png;base64,iVBORw0KGgo/.test(image)
    ) {
      return NextResponse.json(
        { error: "Use a PNG image under 3 MB." },
        { status: 400 },
      );
    }

    const ocr = await extractHandwritingWithDocumentAI(
      image,
      lang,
      body.page === true,
    );

    if (ocr.stub) {
      return NextResponse.json({
        text: "",
        confidence: 0,
        stub: true,
        message: "SARVAM_API_KEY is not configured for Document AI OCR.",
      });
    }

    return NextResponse.json({
      ...ocr,
      ...(!ocr.text
        ? {
            message:
              "No readable text detected. Try writing larger and clearer.",
          }
        : {}),
    });
  } catch (err) {
    const message = "Service unavailable. Please try again later.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
