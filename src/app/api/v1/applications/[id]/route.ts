import { NextRequest, NextResponse } from "next/server";
import {
  authenticate,
  getApplication,
  advanceApplicationStatus,
} from "@/lib/portal/apiStore";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const key = req.headers.get("x-api-key");
  const auth = await authenticate(key);
  if (!auth.ok) {
    return NextResponse.json(
      { error: "unauthorized", message: auth.reason },
      { status: 401 },
    );
  }

  const app = await getApplication(id);
  if (!app) {
    return NextResponse.json(
      { error: "not_found", message: `No application with id ${id}` },
      { status: 404 },
    );
  }

  return NextResponse.json({ application: app });
}

const ALLOWED_NEXT: Array<ReturnType<typeof String>> = [
  "Institute Verification",
  "District Verification",
  "Department Verification",
  "Approved",
  "Rejected",
  "Payment Processing",
  "Payment Credited",
] as unknown as Array<ReturnType<typeof String>>;

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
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

  const next = body.status;
  if (!ALLOWED_NEXT.includes(next)) {
    return NextResponse.json(
      {
        error: "invalid_status",
        message: `status must be one of: ${ALLOWED_NEXT.join(", ")}`,
      },
      { status: 422 },
    );
  }

  const updated = await advanceApplicationStatus(id, next, body.remarks);
  if (!updated) {
    return NextResponse.json(
      { error: "not_found", message: `No application with id ${id}` },
      { status: 404 },
    );
  }

  return NextResponse.json({ application: updated });
}
