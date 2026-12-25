import { NextRequest, NextResponse } from "next/server";
import { extractHandwritingWithDocumentAI } from "@/lib/sarvam";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const image = typeof body.image === "string" ? body.image : "";

    if (!image) {
      return NextResponse.json({ error: "Missing canvas image data." }, { status: 400 });
    }

    const ocr = await extractHandwritingWithDocumentAI(image);

    if (ocr.stub) {
      return NextResponse.json({
        text: "",
        confidence: 0,
        stub: true,
        message:
          "Handwriting canvas captured! Connect Sarvam Document AI in src/lib/sarvam.ts (extractHandwritingWithDocumentAI) to turn sketches into text automatically.",
      });
    }

    return NextResponse.json(ocr);
  } catch (err) {
    const message = err instanceof Error ? err.message : "OCR failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
