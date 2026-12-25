import { NextRequest, NextResponse } from "next/server";
import { deleteWordById, updateWordSource } from "@/lib/db";
import { checkRateLimit, getClientIp, safeCompareSecret } from "@/lib/security";

function isAuthorized(req: NextRequest): {
  ok: boolean;
  error?: string;
  status?: number;
} {
  const ip = getClientIp(req.headers);
  if (!checkRateLimit(`admin:${ip}`, 20, 60_000)) {
    return {
      ok: false,
      error: "Too many admin requests. Try again in a minute.",
      status: 429,
    };
  }

  const configured = process.env.ADMIN_PASSWORD?.trim();
  if (!configured) {
    return {
      ok: false,
      error: "Moderator access is not configured.",
      status: 503,
    };
  }
  const provided = req.headers.get("x-admin-key")?.trim() || "";
  if (!provided || !safeCompareSecret(provided, configured)) {
    return {
      ok: false,
      error: "Unauthorized moderator password.",
      status: 401,
    };
  }
  return { ok: true };
}

export async function GET(req: NextRequest) {
  const auth = isAuthorized(req);
  return NextResponse.json(auth.ok ? { ok: true } : { error: auth.error }, {
    status: auth.status ?? 200,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function PATCH(req: NextRequest) {
  const auth = isAuthorized(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const id = typeof body.id === "string" ? body.id.trim().slice(0, 128) : "";
    const source =
      body.source === "community"
        ? "community"
        : body.source === "sarvam-ai"
          ? "sarvam-ai"
          : null;

    if (!id || !source) {
      return NextResponse.json(
        { error: "Provide valid id and source." },
        { status: 400 },
      );
    }

    const updated = await updateWordSource(id, source);
    if (!updated) {
      return NextResponse.json(
        { error: "Word not found or update failed." },
        { status: 404 },
      );
    }

    return NextResponse.json({ ok: true, id, source });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = isAuthorized(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const id = (req.nextUrl.searchParams.get("id") || "").trim().slice(0, 128);
    if (!id) {
      return NextResponse.json({ error: "Missing word id." }, { status: 400 });
    }

    const deleted = await deleteWordById(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Word not found or delete failed." },
        { status: 404 },
      );
    }

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
