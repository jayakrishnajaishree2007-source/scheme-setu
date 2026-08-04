/**
 * Mock NSP API Key Management
 *
 * Generates, validates, and manages API keys for the Scheme Setu AI
 * mock NSP integration. Keys are stored in-memory (server-side) and
 * persist only for the lifetime of the dev server.
 *
 * Key format: SETU-{tier}-{random}-{random}
 */

import { randomBytes } from "crypto";

export type APIKeyTier = "FREE" | "STANDARD" | "PREMIUM";

export interface APIKeyRecord {
  key: string;
  tier: APIKeyTier;
  owner: string;
  createdAt: string;
  expiresAt: string;
  isActive: boolean;
  rateLimit: number; // requests per minute
  usageCount: number;
  lastUsedAt?: string;
  permissions: string[];
}

// ─── Tier Configuration ──────────────────────────────────────────────────────

const TIER_CONFIG: Record<
  APIKeyTier,
  { rateLimit: number; expiryDays: number; permissions: string[] }
> = {
  FREE: {
    rateLimit: 10,
    expiryDays: 30,
    permissions: ["nsp:scholarships:read", "nsp:status:read"],
  },
  STANDARD: {
    rateLimit: 60,
    expiryDays: 180,
    permissions: [
      "nsp:scholarships:read",
      "nsp:applications:submit",
      "nsp:status:read",
      "nsp:status:advance",
    ],
  },
  PREMIUM: {
    rateLimit: 300,
    expiryDays: 365,
    permissions: [
      "nsp:scholarships:read",
      "nsp:applications:submit",
      "nsp:status:read",
      "nsp:status:advance",
      "nsp:applicant:read",
      "nsp:analytics:read",
      "nsp:webhooks:manage",
    ],
  },
};

// ─── In-Memory Key Store ─────────────────────────────────────────────────────

const keyStore = new Map<string, APIKeyRecord>();

// Seed with a default demo key so the hackathon demo works instantly
const DEMO_KEY = "SETU-PREMIUM-DEMO-2026-HACKATHON";
keyStore.set(DEMO_KEY, {
  key: DEMO_KEY,
  tier: "PREMIUM",
  owner: "Scheme Setu AI Demo",
  createdAt: new Date().toISOString(),
  expiresAt: new Date(Date.now() + 365 * 86400000).toISOString(),
  isActive: true,
  rateLimit: 300,
  usageCount: 0,
  permissions: TIER_CONFIG.PREMIUM.permissions,
});

// ─── Key Generation ──────────────────────────────────────────────────────────

export function generateAPIKey(
  owner: string,
  tier: APIKeyTier = "STANDARD"
): APIKeyRecord {
  const seg1 = randomBytes(4).toString("hex").toUpperCase();
  const seg2 = randomBytes(4).toString("hex").toUpperCase();
  const key = `SETU-${tier}-${seg1}-${seg2}`;

  const config = TIER_CONFIG[tier];
  const now = new Date();
  const expiry = new Date(now.getTime() + config.expiryDays * 86400000);

  const record: APIKeyRecord = {
    key,
    tier,
    owner,
    createdAt: now.toISOString(),
    expiresAt: expiry.toISOString(),
    isActive: true,
    rateLimit: config.rateLimit,
    usageCount: 0,
    permissions: config.permissions,
  };

  keyStore.set(key, record);
  return record;
}

// ─── Key Validation ──────────────────────────────────────────────────────────

export interface KeyValidationResult {
  valid: boolean;
  record?: APIKeyRecord;
  error?: string;
}

export function validateAPIKey(key: string): KeyValidationResult {
  const record = keyStore.get(key);

  if (!record) {
    return { valid: false, error: "API key not found." };
  }
  if (!record.isActive) {
    return { valid: false, error: "API key has been revoked." };
  }
  if (new Date(record.expiresAt) < new Date()) {
    return { valid: false, error: "API key has expired." };
  }

  // Update usage stats
  record.usageCount += 1;
  record.lastUsedAt = new Date().toISOString();
  keyStore.set(key, record);

  return { valid: true, record };
}

// ─── Key Listing ─────────────────────────────────────────────────────────────

export function listAPIKeys(): APIKeyRecord[] {
  return Array.from(keyStore.values());
}

// ─── Key Revocation ──────────────────────────────────────────────────────────

export function revokeAPIKey(key: string): boolean {
  const record = keyStore.get(key);
  if (!record) return false;
  record.isActive = false;
  keyStore.set(key, record);
  return true;
}

// ─── Permission Check ────────────────────────────────────────────────────────

export function hasPermission(key: string, permission: string): boolean {
  const result = validateAPIKey(key);
  if (!result.valid || !result.record) return false;
  return result.record.permissions.includes(permission);
}

// ─── Export tier info for UI ─────────────────────────────────────────────────

export function getTierConfig() {
  return TIER_CONFIG;
}

export function getDemoKey(): string {
  return DEMO_KEY;
}
