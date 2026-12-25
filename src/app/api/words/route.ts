import { NextRequest, NextResponse } from "next/server";
import { getActiveDbBackend, listRecentWords, wordGroups } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const limitParam = Number(req.nextUrl.searchParams.get("limit") || 12);
    if (req.nextUrl.searchParams.get("grouped") === "1") {
      const term = req.nextUrl.searchParams.get("term")?.slice(0, 120);
      return NextResponse.json({
        groups: await wordGroups(
          Number.isFinite(limitParam) ? limitParam : 12,
          term,
        ),
      });
    }
    const words = await listRecentWords(
      Number.isFinite(limitParam) ? limitParam : 12,
    );
    return NextResponse.json({
      backend: getActiveDbBackend(),
      words,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load words";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
