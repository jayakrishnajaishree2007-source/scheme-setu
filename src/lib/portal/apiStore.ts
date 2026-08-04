// Simple JSON-file storage for the demo API.
// Not for production use. All data is fictional and lives in .data/api-store.json.

import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "api-store.json");

export interface ApiKeyRecord {
  id: string;            // public id, e.g. "key_8a2..."
  hashedKey: string;     // sha256 of the raw key
  label: string;         // human label, e.g. "Friend's script"
  createdAt: string;
  lastUsedAt: string | null;
  callCount: number;
  revoked: boolean;
}

export interface ApplicationRecord {
  id: string;            // NSP-DEMO-2026-XXXXXX
  schemeId: string;
  schemeName: string;
  student: {
    fullName: string;
    dob?: string;
    gender?: string;
    category?: string;
    mobile?: string;
    email?: string;
    domicile?: string;
    address?: string;
    district?: string;
    state?: string;
    pinCode?: string;
    aadhaarLast4?: string;
    income?: number;
  };
  academic: {
    institution?: string;
    institutionCode?: string;
    course?: string;
    branch?: string;
    currentYear?: string;
    admissionYear?: string;
    modeOfStudy?: string;
    previousQualification?: string;
    previousPercentage?: number;
    rollNumber?: string;
    registrationNumber?: string;
    hostelStatus?: string;
  };
  bank?: {
    holderName?: string;
    bankName?: string;
    account?: string;       // demo only
    ifsc?: string;
    type?: string;
  };
  documents: { name: string; fileName: string; uploadedAt: string }[];
  academicYear: string;
  applicationType: "Fresh" | "Renewal";
  submittedAt: string;
  status:
    | "Submitted"
    | "Institute Verification"
    | "District Verification"
    | "Department Verification"
    | "Approved"
    | "Rejected"
    | "Payment Processing"
    | "Payment Credited";
  remarks?: string;
  createdByKeyId?: string;
}

interface Store {
  keys: ApiKeyRecord[];
  applications: ApplicationRecord[];
  failedAttempts: { [keyId: string]: { count: number; firstAt: string } };
}

let memCache: Store | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function ensureDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch {
    /* ignore */
  }
}

async function loadFromDisk(): Promise<Store> {
  if (memCache) return memCache;
  await ensureDir();
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    memCache = JSON.parse(raw) as Store;
    // Ensure shape
    if (!memCache.keys) memCache.keys = [];
    if (!memCache.applications) memCache.applications = [];
    if (!memCache.failedAttempts) memCache.failedAttempts = {};
  } catch {
    memCache = { keys: [], applications: [], failedAttempts: {} };
  }
  return memCache;
}

async function persist() {
  if (!memCache) return;
  const snapshot = JSON.stringify(memCache, null, 2);
  // Serialise writes
  writeQueue = writeQueue
    .catch(() => undefined)
    .then(async () => {
      await ensureDir();
      await fs.writeFile(STORE_PATH, snapshot, "utf-8");
    });
  await writeQueue;
}

function hashKey(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

function generateId(prefix: string, len = 16): string {
  return (
    prefix +
    crypto
      .randomBytes(len)
      .toString("base64")
      .replace(/[+/=]/g, "")
      .slice(0, len)
  );
}

function generateAppId(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `NSP-DEMO-2026-${num}`;
}

export async function createApiKey(label: string): Promise<{ record: ApiKeyRecord; rawKey: string }> {
  const store = await loadFromDisk();
  // raw key format: nsp_demo_sk_live_<32 chars>
  const rawKey = "nsp_demo_sk_live_" + crypto.randomBytes(24).toString("hex");
  const id = generateId("key_", 12);
  const record: ApiKeyRecord = {
    id,
    hashedKey: hashKey(rawKey),
    label: label || "Unnamed",
    createdAt: new Date().toISOString(),
    lastUsedAt: null,
    callCount: 0,
    revoked: false,
  };
  store.keys.push(record);
  await persist();
  return { record, rawKey };
}

export async function listApiKeys(): Promise<ApiKeyRecord[]> {
  const store = await loadFromDisk();
  return store.keys;
}

export async function revokeApiKey(id: string): Promise<boolean> {
  const store = await loadFromDisk();
  const k = store.keys.find((x) => x.id === id);
  if (!k) return false;
  k.revoked = true;
  await persist();
  return true;
}

export interface AuthResult {
  ok: boolean;
  keyId?: string;
  reason?: string;
}

const RATE_WINDOW_MS = 60_000;
const MAX_FAILS_PER_WINDOW = 10;

export async function authenticate(rawKey: string | null | undefined): Promise<AuthResult> {
  if (!rawKey) return { ok: false, reason: "Missing X-API-Key header" };
  const store = await loadFromDisk();
  const hashed = hashKey(rawKey);
  const k = store.keys.find((x) => x.hashedKey === hashed);
  if (!k) return { ok: false, reason: "Unknown API key" };
  if (k.revoked) return { ok: false, reason: "API key has been revoked" };

  // Rate limit failed attempts
  const now = Date.now();
  const fa = store.failedAttempts[k.id];
  if (fa && now - new Date(fa.firstAt).getTime() < RATE_WINDOW_MS) {
    if (fa.count >= MAX_FAILS_PER_WINDOW) {
      return { ok: false, reason: "Too many failed attempts; key temporarily locked" };
    }
  }
  // Reset on success
  delete store.failedAttempts[k.id];

  k.lastUsedAt = new Date().toISOString();
  k.callCount += 1;
  await persist();
  return { ok: true, keyId: k.id };
}

export async function recordFailedAttempt(rawKey: string) {
  const store = await loadFromDisk();
  const hashed = hashKey(rawKey);
  const k = store.keys.find((x) => x.hashedKey === hashed);
  if (!k) return;
  const now = Date.now();
  const fa = store.failedAttempts[k.id];
  if (fa && now - new Date(fa.firstAt).getTime() < RATE_WINDOW_MS) {
    fa.count += 1;
  } else {
    store.failedAttempts[k.id] = { count: 1, firstAt: new Date().toISOString() };
  }
  await persist();
}

export async function saveApplication(app: Omit<ApplicationRecord, "id" | "submittedAt" | "status">, createdByKeyId?: string): Promise<ApplicationRecord> {
  const store = await loadFromDisk();
  const record: ApplicationRecord = {
    ...app,
    id: generateAppId(),
    submittedAt: new Date().toISOString(),
    status: "Submitted",
    createdByKeyId,
  };
  store.applications.unshift(record);
  await persist();
  return record;
}

export async function getApplication(id: string): Promise<ApplicationRecord | undefined> {
  const store = await loadFromDisk();
  return store.applications.find((a) => a.id === id);
}

export async function listApplicationsByStudent(fullName: string): Promise<ApplicationRecord[]> {
  const store = await loadFromDisk();
  const needle = fullName.trim().toLowerCase();
  return store.applications.filter(
    (a) => a.student.fullName.trim().toLowerCase() === needle,
  );
}

export async function advanceApplicationStatus(
  id: string,
  nextStatus: ApplicationRecord["status"],
  remarks?: string,
): Promise<ApplicationRecord | null> {
  const store = await loadFromDisk();
  const a = store.applications.find((x) => x.id === id);
  if (!a) return null;
  a.status = nextStatus;
  if (remarks) a.remarks = remarks;
  await persist();
  return a;
}
