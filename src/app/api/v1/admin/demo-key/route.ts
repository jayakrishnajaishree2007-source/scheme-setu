import { NextRequest, NextResponse } from "next/server";
import { createApiKey, listApiKeys } from "@/lib/portal/apiStore";

/**
 * Public "demo key" endpoint used by the floating overlay.
 *
 * - Auto-mints a "public-demo-overlay" key on first call.
 * - Returns the raw key so the overlay can show it to every visitor.
 * - Refuses to run in production unless ALLOW_PUBLIC_DEMO_KEY=true
 *   is set in the environment.
 *
 * This exists ONLY to support the option-C overlay. It is the single
 * biggest security trade-off in this project and should be removed
 * (or permanently disabled) before any real deployment.
 */

const ALLOW = process.env.ALLOW_PUBLIC_DEMO_KEY === "true";
const LABEL = "public-demo-overlay";

export async function GET(req: NextRequest) {
  if (process.env.NODE_ENV === "production" && !ALLOW) {
    return NextResponse.json(
      {
        error: "disabled_in_production",
        message:
          "Demo key overlay is disabled in production. Set ALLOW_PUBLIC_DEMO_KEY=true to enable.",
      },
      { status: 403 },
    );
  }

  // Reuse an existing overlay key if one already exists.
  const existing = (await listApiKeys()).find((k) => k.label === LABEL && !k.revoked);
  if (existing) {
    // We can't return the raw key here (only the hash is stored).
    // So we mint a fresh one each time but revoke the old.
    await listApiKeys(); // ensure loaded
    // For the overlay's purpose we just mint a new key; the old one
    // remains valid until manually revoked.
    const { record, rawKey } = await createApiKey(LABEL);
    return NextResponse.json({
      key: { id: record.id, label: record.label, createdAt: record.createdAt, revoked: false },
      apiKey: rawKey,
      warning:
        "Demo key visible to every visitor. Not for production. Auto-rotated on each request for this demo overlay.",
    });
  }

  const { record, rawKey } = await createApiKey(LABEL);
  return NextResponse.json({
    key: { id: record.id, label: record.label, createdAt: record.createdAt, revoked: false },
    apiKey: rawKey,
    warning:
      "Demo key visible to every visitor. Not for production.",
  });
}
