import { NextRequest, NextResponse } from "next/server";
import { findWordByNormalized, listRecentWords } from "@/lib/db";
import { contributions, publicPosts } from "@/lib/community";
import { sanitizeLanguageCode } from "@/lib/security";
import { normalizeTerm } from "@/lib/types";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const q = normalizeTerm((params.get("q") || "").slice(0, 120));
  const lang = sanitizeLanguageCode(params.get("lang") || "");
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "public, max-age=60",
  };
  try {
    const words = q
      ? [await findWordByNormalized(q, lang)]
      : await listRecentWords(50);
    const posts = publicPosts(await contributions("board"));
    const requests = posts.filter(
      (p) =>
        p.kind === "request" &&
        (!lang || p.content.startsWith(lang + " · ")) &&
        (!q || normalizeTerm(p.content.slice(5)) === q),
    );
    const answers = posts
      .filter(
        (p) => p.kind === "answer" && requests.some((r) => r.id === p.parent),
      )
      .map((p) => ({
        request: requests.find((r) => r.id === p.parent)!.content,
        meaning: p.content,
        helpful: p.helpful,
        trusted: p.trusted,
      }));
    return NextResponse.json(
      {
        words: words.filter(
          (w) =>
            w?.source === "community" && (!lang || w.language_code === lang),
        ),
        answers,
      },
      { headers },
    );
  } catch {
    return NextResponse.json(
      { error: "Dictionary unavailable" },
      { status: 503, headers },
    );
  }
}
