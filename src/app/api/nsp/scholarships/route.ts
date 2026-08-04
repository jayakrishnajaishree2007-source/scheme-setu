/**
 * GET /api/nsp/scholarships — List all mock NSP scholarships
 *
 * Query params (all optional):
 *   - category: filter by eligibleCategories (e.g., OBC, SC)
 *   - level: CENTRAL | STATE
 *   - status: OPEN | CLOSED | UPCOMING
 *   - minIncome: filter scholarships where maxIncome >= value
 *
 * Requires X-API-Key header.
 */

import { NextRequest, NextResponse } from "next/server";
import { validateAPIKey, hasPermission } from "@/lib/nsp/apiKeyManager";
import { MOCK_NSP_SCHOLARSHIPS } from "@/data/nsp/mockNSPData";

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
  if (!hasPermission(apiKey, "nsp:scholarships:read")) {
    return NextResponse.json(
      { error: "Insufficient permissions: nsp:scholarships:read required." },
      { status: 403 }
    );
  }

  // Filters
  const { searchParams } = new URL(request.url);
  const categoryFilter = searchParams.get("category")?.toUpperCase();
  const levelFilter = searchParams.get("level")?.toUpperCase();
  const statusFilter = searchParams.get("status")?.toUpperCase();
  const minIncomeFilter = searchParams.get("minIncome")
    ? parseInt(searchParams.get("minIncome")!, 10)
    : undefined;

  let results = [...MOCK_NSP_SCHOLARSHIPS];

  if (categoryFilter) {
    results = results.filter((s) =>
      s.eligibleCategories.includes(categoryFilter)
    );
  }
  if (levelFilter) {
    results = results.filter((s) => s.level === levelFilter);
  }
  if (statusFilter) {
    results = results.filter((s) => s.status === statusFilter);
  }
  if (minIncomeFilter !== undefined) {
    results = results.filter((s) => s.maxIncome >= minIncomeFilter);
  }

  return NextResponse.json({
    count: results.length,
    scholarships: results,
    _meta: {
      source: "Scheme Setu AI — Mock NSP API",
      disclaimer: "This is simulated data for hackathon demonstration purposes only.",
    },
  });
}
