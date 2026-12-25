import { findWordByNormalized } from "@/lib/db";
import { normalizeTerm } from "@/lib/types";
import { NextRequest, NextResponse } from "next/server";
import { createHash, randomUUID } from "node:crypto";
import { contributions, publicPosts } from "@/lib/community";
import {
  checkRateLimit,
  getClientIp,
  safeCompareSecret,
  sanitizeDictionaryInput,
  sanitizeLanguageCode,
} from "@/lib/security";
const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const fail = (error: string, status = 400) =>
  NextResponse.json({ error }, { status });
async function handle(req: NextRequest) {
  const topic = req.nextUrl.searchParams.get("topic") || "board";
  const admin = topic === "admin";
  if (!checkRateLimit("community:" + getClientIp(req.headers), 100, 60000))
    return fail("Try again in a minute.", 429);
  if (admin || req.method === "DELETE") {
    const key = process.env.ADMIN_PASSWORD?.trim();
    if (!key || !safeCompareSecret(req.headers.get("x-admin-key") || "", key))
      return fail("Moderator access required.", 403);
  }
  if (!/^[\w-]{1,128}$/.test(topic)) return fail("Invalid topic");
  const token = req.cookies.get("reader")?.value || randomUUID();
  const author = hash(token);
  if (req.method === "DELETE") {
    const remove = req.nextUrl.searchParams.get("id") || "";
    if (!/^(?:[a-f0-9-]{36}|[a-f0-9]{64})$/.test(remove))
      return fail("Invalid contribution");
    await contributions(topic, { remove });
    return NextResponse.json({ ok: true });
  }
  const rows = await contributions(admin ? "" : topic);
  if (req.method === "GET") {
    const likes = rows.filter((r) => r.kind === "vote" && !r.parent);
    const response = NextResponse.json(
      {
        posts: publicPosts(rows, author),
        helpful: likes.length,
        voted: likes.some((r) => r.author === author),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
    if (!req.cookies.has("reader"))
      response.cookies.set("reader", token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 31536000,
        secure: req.nextUrl.protocol === "https:",
      });
    return response;
  }
  if (
    admin ||
    !req.cookies.has("reader") ||
    !req.headers.get("content-type")?.includes("application/json")
  )
    return fail("Refresh to contribute.");
  if (!checkRateLimit("post:" + getClientIp(req.headers), 20, 60000))
    return fail("Please wait before posting again.", 429);
  const body = await req.json().catch(() => null);
  const kind = body?.kind;
  const content =
    typeof body?.content === "string"
      ? sanitizeDictionaryInput(body.content, kind === "request" ? 120 : 500)
      : "";
  const parent = typeof body?.parent === "string" ? body.parent : "";
  const target = rows.find((r) => r.id === parent);
  const board = topic === "board";
  if (kind === "vote") {
    if (
      parent
        ? !target ||
          target.author === author ||
          !["answer", "note", "sense"].includes(target.kind)
        : board
    )
      return fail("Invalid vote");
  } else if (kind === "sense") {
    const lang = sanitizeLanguageCode(body.lang);
    if (
      board ||
      parent ||
      !lang ||
      !content ||
      content.length > 200 ||
      typeof body.term !== "string"
    )
      return fail("Invalid meaning.");
    const word = await findWordByNormalized(body.term.slice(0, 120), lang);
    if (word?.id !== topic) return fail("Word not found.", 404);
    if (normalizeTerm(content) === normalizeTerm(word.short_meaning))
      return NextResponse.json({ ok: true });
  } else if (
    !content ||
    (kind === "request"
      ? !board || !!parent || !sanitizeLanguageCode(body.lang)
      : kind === "answer"
        ? !board || target?.kind !== "request"
        : kind !== "note" || board || !!parent)
  )
    return fail("Invalid contribution");
  const id =
    kind === "sense"
      ? hash(JSON.stringify([topic, "sense", normalizeTerm(content)]))
      : kind === "vote"
        ? hash(JSON.stringify([author, topic, parent]))
        : randomUUID();
  await contributions(topic, {
    insert: {
      id,
      topic,
      author,
      kind,
      parent,
      content:
        kind === "request"
          ? sanitizeLanguageCode(body.lang) + " · " + content
          : kind === "vote"
            ? ""
            : content,
      created: new Date().toISOString(),
    },
  });
  return NextResponse.json({ ok: true });
}
async function route(req: NextRequest) {
  try {
    return await handle(req);
  } catch {
    return fail("Discussion unavailable. Please try later.", 503);
  }
}
export { route as GET, route as POST, route as DELETE };
