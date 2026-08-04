/**
 * POST /api/nsp/apply — Submit a mock NSP application
 *
 * Body: { scholarshipId, applicant }
 * Requires X-API-Key header with nsp:applications:submit permission.
 */

import { NextRequest, NextResponse } from "next/server";
import { validateAPIKey, hasPermission } from "@/lib/nsp/apiKeyManager";
import {
  MOCK_NSP_SCHOLARSHIPS,
  MOCK_NSP_DEMO_APPLICANT,
  createMockNSPApplication,
  type NSPApplicant,
  type NSPApplicationRecord,
} from "@/data/nsp/mockNSPData";

// In-memory application store
const applicationStore = new Map<string, NSPApplicationRecord>();

export { applicationStore };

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
  if (!hasPermission(apiKey, "nsp:applications:submit")) {
    return NextResponse.json(
      { error: "Insufficient permissions: nsp:applications:submit required." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const scholarshipId: string = body.scholarshipId;
    const applicant: NSPApplicant = body.applicant || MOCK_NSP_DEMO_APPLICANT;

    // Validate scholarship exists
    const scholarship = MOCK_NSP_SCHOLARSHIPS.find(
      (s) => s.nspScholarshipId === scholarshipId
    );
    if (!scholarship) {
      return NextResponse.json(
        {
          error: `Scholarship '${scholarshipId}' not found in NSP catalogue.`,
          availableIds: MOCK_NSP_SCHOLARSHIPS.map((s) => s.nspScholarshipId),
        },
        { status: 404 }
      );
    }

    // Check if scholarship is open
    if (scholarship.status !== "OPEN") {
      return NextResponse.json(
        {
          error: `Scholarship '${scholarship.name}' is currently ${scholarship.status}.`,
        },
        { status: 400 }
      );
    }

    // Create application record
    const record = createMockNSPApplication(scholarshipId, applicant);
    applicationStore.set(record.applicationId, record);

    return NextResponse.json(
      {
        success: true,
        message: "Application submitted successfully to Mock NSP.",
        applicationId: record.applicationId,
        scholarshipName: scholarship.name,
        stage: record.stage,
        submittedAt: record.submittedAt,
        applicantName: applicant.fullName,
        _disclaimer:
          "This is a mock submission. No real NSP application was created.",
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
