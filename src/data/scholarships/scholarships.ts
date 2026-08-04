import { Scholarship } from "@/types/scholarship";

// Production and Test Fixture Scholarships
export const PRODUCTION_SCHOLARSHIPS: Scholarship[] = [
  // Official verified production scholarships can be added here as verified
];

export const TEST_FIXTURE_SCHOLARSHIPS: Scholarship[] = [
  {
    schemaVersion: 1,
    id: "test-merit-scholarship-2026",
    name: "Test Merit Scholarship",
    provider: "National Scholarship Demo Board",
    description: "Fictional test fixture for evaluating academic merit eligibility rules.",
    benefit: "₹50,000 per academic year",
    applicationDeadline: "31st October 2026",
    isTestFixture: true,
    lastVerifiedAt: "2026-08-01",
    source: {
      title: "Test Merit Guidelines v1.0",
      documentName: "test_merit_guidelines.pdf",
      page: 2,
      lastVerifiedAt: "2026-08-01",
    },
    requiredDocuments: ["MARKSHEET", "BANK_PASSBOOK", "PASSPORT_PHOTO", "AADHAAR"],
    eligibilityRules: [
      {
        id: "academic_percentage_min",
        field: "academic.previousPercentage",
        operator: "GREATER_THAN_OR_EQUAL",
        value: 75,
        required: true,
        description: "Must have secured minimum 75% marks in previous examination",
      },
      {
        id: "max_income_limit",
        field: "income.annualFamilyIncome",
        operator: "LESS_THAN_OR_EQUAL",
        value: 400000,
        required: true,
        description: "Annual family income must not exceed ₹4,000,000",
      },
    ],
  },
  {
    schemaVersion: 1,
    id: "test-income-scholarship-2026",
    name: "Test Income Scholarship",
    provider: "Social Welfare Demo Trust",
    description: "Fictional test fixture for evaluating income and category eligibility rules.",
    benefit: "₹30,000 per academic year",
    applicationDeadline: "15th November 2026",
    isTestFixture: true,
    lastVerifiedAt: "2026-08-01",
    source: {
      title: "Social Welfare Trust Scheme Guidelines",
      documentName: "social_welfare_demo.pdf",
      page: 5,
      lastVerifiedAt: "2026-08-01",
    },
    requiredDocuments: ["INCOME_CERTIFICATE", "COMMUNITY_CERTIFICATE", "BANK_PASSBOOK", "AADHAAR"],
    eligibilityRules: [
      {
        id: "income_limit_strict",
        field: "income.annualFamilyIncome",
        operator: "LESS_THAN_OR_EQUAL",
        value: 250000,
        required: true,
        description: "Annual family income must be less than or equal to ₹2,50,000",
      },
      {
        id: "eligible_categories",
        field: "personal.category",
        operator: "IN",
        value: ["OBC", "SC", "ST", "EWS", "MINORITY"],
        required: true,
        description: "Must belong to reserved category (OBC/SC/ST/EWS/Minority)",
      },
    ],
  },
];

// Returns available scholarships (combining test fixtures when in demo/test mode)
export function getAvailableScholarships(includeTestFixtures = true): Scholarship[] {
  if (includeTestFixtures) {
    return [...PRODUCTION_SCHOLARSHIPS, ...TEST_FIXTURE_SCHOLARSHIPS];
  }
  return PRODUCTION_SCHOLARSHIPS;
}
