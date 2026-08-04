import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "nsp-demo-portal-api",
    version: "v1",
    demo: true,
    docs: "/api-explorer",
  });
}
