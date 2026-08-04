/**
 * GET  /api/nsp/status?applicationId=... — Check application status
 * POST /api/nsp/status                  — Advance application stage (demo)
 *
 * Requires X-API-Key header.
 */

import { NextRequest, NextResponse } from "next/server";
import { validateAPIKey, hasPermission } from "@/lib/nsp/apiKeyManager";
import { advanceNSPApplicationStage } from "@/data/nsp/mockNSPData";
import { applicationStore } from "@/app/api/nsp/apply/route";

export async function GET(request: NextRequest) {
  // Auth
  const apiKey = request.headers.get("x-api-key") || "";
  const validation = validateAPIKey(apiKey);
  if (!validation.valid) {
    return NextResponse.json(
      { error: `Authentication failed: ${validation.error}` },
      { status: 401 }
    );
  }
  if (!hasPermission(apiKey, "nsp:status:read")) {
    return NextResponse.json(
      { error: "Insufficient permissions: nsp:status:read required." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const applicationId = searchParams.get("applicationId");

  if (!applicationId) {
    // Return all applications
    const all = Array.from(applicationStore.values());
    return NextResponse.json({
      count: all.length,
      applications: all.map((a) => ({
        applicationId: a.applicationId,
        scholarshipId: a.nspScholarshipId,
        applicantName: a.applicant.fullName,
        stage: a.stage,
        submittedAt: a.submittedAt,
        lastUpdatedAt: a.lastUpdatedAt,
        disbursementAmount: a.disbursementAmount || null,
      })),
    });
  }

  const record = applicationStore.get(applicationId);
  if (!record) {
    return NextResponse.json(
      { error: `Application '${applicationId}' not found.` },
      { status: 404 }
    );
  }

  return NextResponse.json({
    applicationId: record.applicationId,
    scholarshipId: record.nspScholarshipId,
    applicant: record.applicant,
    stage: record.stage,
    submittedAt: record.submittedAt,
    lastUpdatedAt: record.lastUpdatedAt,
    remarks: record.remarks,
    disbursementAmount: record.disbursementAmount || null,
    disbursementDate: record.disbursementDate || null,
  });
}

export async function POST(request: NextRequest) {
  // Auth
  const apiKey = request.headers.get("x-api-key") || "";
  const validation = validateAPIKey(apiKey);
  if (!validation.valid) {
    return NextResponse.json(
      { error: `Authentication failed: ${validation.error}` },
      { status: 401 }
    );
  }
  if (!hasPermission(apiKey, "nsp:status:advance")) {
    return NextResponse.json(
      { error: "Insufficient permissions: nsp:status:advance required." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const applicationId: string = body.applicationId;

    if (!applicationId) {
      return NextResponse.json(
        { error: "applicationId is required." },
        { status: 400 }
      );
    }

    const record = applicationStore.get(applicationId);
    if (!record) {
      return NextResponse.json(
        { error: `Application '${applicationId}' not found.` },
        { status: 404 }
      );
    }

    const previousStage = record.stage;
    const updated = advanceNSPApplicationStage(record);
    applicationStore.set(applicationId, updated);

    return NextResponse.json({
      success: true,
      applicationId: updated.applicationId,
      previousStage,
      currentStage: updated.stage,
      lastUpdatedAt: updated.lastUpdatedAt,
      remarks: updated.remarks,
      disbursementAmount: updated.disbursementAmount || null,
      _disclaimer: "Mock stage advancement for demonstration only.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }
}
