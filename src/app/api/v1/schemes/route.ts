import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/portal/apiStore";
import { SCHEMES, findScheme } from "@/lib/portal/data";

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
  const category = searchParams.get("category");
  const type = searchParams.get("type");
  const level = searchParams.get("level");
  const status = searchParams.get("status");
  const eligibleFor = searchParams.get("eligibleFor");

  let list = SCHEMES.map((s) => ({
    id: s.id,
    schemeCode: s.schemeCode,
    name: s.name,
    ministry: s.ministry,
    type: s.type,
    level: s.level,
    category: s.category,
    gender: s.gender,
    incomeLimit: s.incomeLimit,
    minPercentage: s.minPercentage,
    benefit: s.benefit,
    benefitAmount: s.benefitAmount,
    openingDate: s.openingDate,
    closingDate: s.closingDate,
    status: s.status,
  }));

  if (category) {
    list = list.filter((s) => s.category.includes(category));
  }
  if (type) {
    list = list.filter((s) => s.type.toLowerCase() === type.toLowerCase());
  }
  if (level) {
    list = list.filter((s) => s.level === level);
  }
  if (status) {
    list = list.filter((s) => s.status === status);
  }
  if (eligibleFor) {
    list = list.filter((s) => s.category.includes(eligibleFor));
  }

  return NextResponse.json({
    count: list.length,
    schemes: list,
  });
}

export async function POST(req: NextRequest) {
  // /api/v1/schemes isn't used for writes in this demo.
  // /api/v1/schemes/:id handles single-scheme reads.
  void findScheme;
  return NextResponse.json(
    { error: "method_not_allowed" },
    { status: 405, headers: { Allow: "GET" } },
  );
}
