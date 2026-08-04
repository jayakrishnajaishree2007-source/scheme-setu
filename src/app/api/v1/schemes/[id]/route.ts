import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/portal/apiStore";
import { findScheme } from "@/lib/portal/data";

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

  const s = findScheme(id);
  if (!s) {
    return NextResponse.json(
      { error: "not_found", message: `No scheme with id ${id}` },
      { status: 404 },
    );
  }

  return NextResponse.json({ scheme: s });
}
