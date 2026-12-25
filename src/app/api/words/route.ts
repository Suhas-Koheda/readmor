import { NextRequest, NextResponse } from "next/server";
import { getActiveDbBackend, listRecentWords } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const limitParam = Number(req.nextUrl.searchParams.get("limit") || 12);
    const words = await listRecentWords(Number.isFinite(limitParam) ? limitParam : 12);
    return NextResponse.json({
      backend: getActiveDbBackend(),
      words,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load words";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
