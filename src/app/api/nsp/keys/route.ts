/**
 * POST /api/nsp/keys — Generate a new API key
 * GET  /api/nsp/keys — List all API keys
 */

import { NextRequest, NextResponse } from "next/server";
import {
  generateAPIKey,
  listAPIKeys,
  revokeAPIKey,
  getTierConfig,
  getDemoKey,
  type APIKeyTier,
} from "@/lib/nsp/apiKeyManager";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const owner: string = body.owner || "Anonymous";
    const tier: APIKeyTier = body.tier || "STANDARD";

    if (!["FREE", "STANDARD", "PREMIUM"].includes(tier)) {
      return NextResponse.json(
        { error: "Invalid tier. Must be FREE, STANDARD, or PREMIUM." },
        { status: 400 }
      );
    }

    const record = generateAPIKey(owner, tier);

    return NextResponse.json(
      {
        success: true,
        message: "API key generated successfully.",
        apiKey: record.key,
        tier: record.tier,
        owner: record.owner,
        rateLimit: `${record.rateLimit} requests/min`,
        permissions: record.permissions,
        expiresAt: record.expiresAt,
        createdAt: record.createdAt,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }
}

export async function GET() {
  const keys = listAPIKeys();
  const tiers = getTierConfig();
  const demoKey = getDemoKey();

  return NextResponse.json({
    totalKeys: keys.length,
    demoKey,
    tiers: Object.entries(tiers).map(([name, config]) => ({
      tier: name,
      rateLimit: `${config.rateLimit} requests/min`,
      expiryDays: config.expiryDays,
      permissions: config.permissions,
    })),
    keys: keys.map((k) => ({
      key: k.key,
      tier: k.tier,
      owner: k.owner,
      isActive: k.isActive,
      usageCount: k.usageCount,
      createdAt: k.createdAt,
      expiresAt: k.expiresAt,
      lastUsedAt: k.lastUsedAt || null,
    })),
  });
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const key: string = body.key;
    if (!key) {
      return NextResponse.json({ error: "key is required." }, { status: 400 });
    }
    const revoked = revokeAPIKey(key);
    if (!revoked) {
      return NextResponse.json({ error: "Key not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Key revoked." });
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }
}
