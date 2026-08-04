import { NextRequest, NextResponse } from "next/server";
import { authenticate, saveApplication, listApplicationsByStudent } from "@/lib/portal/apiStore";
import { findScheme } from "@/lib/portal/data";

export async function POST(req: NextRequest) {
  const key = req.headers.get("x-api-key");
  const auth = await authenticate(key);
  if (!auth.ok) {
    return NextResponse.json(
      { error: "unauthorized", message: auth.reason },
      { status: 401 },
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "bad_request", message: "Body must be valid JSON" },
      { status: 400 },
    );
  }

  // Validate required fields
  const errors: string[] = [];
  if (!body.schemeId) errors.push("schemeId is required");
  if (!body.student?.fullName) errors.push("student.fullName is required");
  if (body.documents && !Array.isArray(body.documents)) {
    errors.push("documents must be an array");
  }
  if (errors.length) {
    return NextResponse.json(
      { error: "validation_failed", errors },
      { status: 422 },
    );
  }

  const scheme = findScheme(body.schemeId);
  if (!scheme) {
    return NextResponse.json(
      {
        error: "unknown_scheme",
        message: `schemeId ${body.schemeId} does not exist. Call GET /api/v1/schemes for the list.`,
      },
      { status: 404 },
    );
  }

  const record = await saveApplication(
    {
      schemeId: body.schemeId,
      schemeName: scheme.name,
      student: body.student,
      academic: body.academic || {},
      bank: body.bank,
      documents: Array.isArray(body.documents) ? body.documents : [],
      academicYear: body.academicYear || "2026-27",
      applicationType: body.applicationType === "Renewal" ? "Renewal" : "Fresh",
    },
    auth.keyId,
  );

  return NextResponse.json(
    {
      application: {
        id: record.id,
        status: record.status,
        submittedAt: record.submittedAt,
        schemeId: record.schemeId,
        schemeName: record.schemeName,
        student: { fullName: record.student.fullName },
      },
      next: {
        track: `/api/v1/applications/${record.id}`,
      },
    },
    { status: 201 },
  );
}

export async function GET(req: NextRequest) {
  const key = req.headers.get("x-api-key");
  const auth = await authenticate(key);
  if (!auth.ok) {
    return NextResponse.json(
      { error: "unauthorized", message: auth.reason },
      { status: 401 },
    );
  }

  const { searchParams } = new URL(req.url);
  const studentName = searchParams.get("studentName");
  if (!studentName) {
    return NextResponse.json(
      {
        error: "bad_request",
        message: "Provide ?studentName=<full name> to list applications for a student.",
      },
      { status: 400 },
    );
  }

  const apps = await listApplicationsByStudent(studentName);
  return NextResponse.json({
    count: apps.length,
    applications: apps.map((a) => ({
      id: a.id,
      schemeId: a.schemeId,
      schemeName: a.schemeName,
      academicYear: a.academicYear,
      applicationType: a.applicationType,
      submittedAt: a.submittedAt,
      status: a.status,
      student: { fullName: a.student.fullName },
    })),
  });
}
