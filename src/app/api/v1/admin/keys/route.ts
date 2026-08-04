import { NextRequest, NextResponse } from "next/server";
import {
  createApiKey,
  listApiKeys,
  revokeApiKey,
} from "@/lib/portal/apiStore";

// Simple shared-secret admin auth. The admin secret is set via env var.
// In the demo UI, it's pre-filled and visible — this is for the
// student's own use, not for production.

function adminOk(req: NextRequest) {
  const secret =
    process.env.ADMIN_SECRET || "nsp_demo_admin_secret_change_me";
  const provided = req.headers.get("x-admin-secret");
  return provided === secret;
}

export async function GET(req: NextRequest) {
  if (!adminOk(req)) {
    return NextResponse.json(
      { error: "unauthorized", message: "X-Admin-Secret header required" },
      { status: 401 },
    );
  }
  const keys = await listApiKeys();
  return NextResponse.json({
    keys: keys.map((k) => ({
      id: k.id,
      label: k.label,
      createdAt: k.createdAt,
      lastUsedAt: k.lastUsedAt,
      callCount: k.callCount,
      revoked: k.revoked,
    })),
  });
}

export async function POST(req: NextRequest) {
  if (!adminOk(req)) {
    return NextResponse.json(
      { error: "unauthorized", message: "X-Admin-Secret header required" },
      { status: 401 },
    );
  }

  let body: any = {};
  try {
    body = await req.json();
  } catch {
    /* empty body ok */
  }

  const label = (body?.label || "Untitled key").toString().slice(0, 64);
  const { record, rawKey } = await createApiKey(label);

  return NextResponse.json(
    {
      key: {
        id: record.id,
        label: record.label,
        createdAt: record.createdAt,
        revoked: record.revoked,
      },
      // ⚠️ returned only once. Store it now; it cannot be retrieved later.
      apiKey: rawKey,
    },
    { status: 201 },
  );
}

export async function DELETE(req: NextRequest) {
  if (!adminOk(req)) {
    return NextResponse.json(
      { error: "unauthorized", message: "X-Admin-Secret header required" },
      { status: 401 },
    );
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "bad_request", message: "id query param required" },
      { status: 400 },
    );
  }
  const ok = await revokeApiKey(id);
  if (!ok) {
    return NextResponse.json(
      { error: "not_found", message: `No key with id ${id}` },
      { status: 404 },
    );
  }
  return NextResponse.json({ revoked: true, id });
}
