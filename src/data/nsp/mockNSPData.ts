/**
 * Mock National Scholarship Portal (NSP) Data
 *
 * This module provides realistic mock data that simulates the National
 * Scholarship Portal's scholarship catalogue, applicant records, and
 * application lifecycle. All data is fictional and for hackathon
 * demonstration purposes only.
 */

// ─── NSP Scholarship Catalogue ───────────────────────────────────────────────

export interface NSPScholarship {
  nspScholarshipId: string;
  name: string;
  ministry: string;
  level: "CENTRAL" | "STATE";
  category: string;
  description: string;
  benefit: string;
  eligibilitySummary: string;
  applicationStartDate: string;
  applicationEndDate: string;
  renewalAvailable: boolean;
  requiredDocuments: string[];
  maxIncome: number;
  minPercentage: number;
  eligibleCategories: string[];
  status: "OPEN" | "CLOSED" | "UPCOMING";
}

export interface NSPApplicant {
  nspApplicantId: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  aadhaarLast4: string;
  mobile: string;
  email: string;
  state: string;
  district: string;
  category: string;
  institution: string;
  course: string;
  yearOfStudy: number;
  previousPercentage: number;
  annualFamilyIncome: number;
  bankAccount: string;
  ifsc: string;
}

export type NSPApplicationStage =
  | "SUBMITTED"
  | "INSTITUTE_VERIFICATION"
  | "DISTRICT_VERIFICATION"
  | "STATE_VERIFICATION"
  | "CENTRAL_REVIEW"
  | "APPROVED"
  | "SCHOLARSHIP_DISBURSED"
  | "REJECTED";

export interface NSPApplicationRecord {
  applicationId: string;
  nspScholarshipId: string;
  applicant: NSPApplicant;
  stage: NSPApplicationStage;
  submittedAt: string;
  lastUpdatedAt: string;
  remarks: string[];
  disbursementAmount?: number;
  disbursementDate?: string;
  rejectionReason?: string;
}

// ─── Mock NSP Scholarship Catalogue ──────────────────────────────────────────

export const MOCK_NSP_SCHOLARSHIPS: NSPScholarship[] = [
  {
    nspScholarshipId: "NSP-CS-PM-001",
    name: "Prime Minister's Scholarship Scheme for Central Armed Police Forces & Assam Rifles",
    ministry: "Ministry of Home Affairs",
    level: "CENTRAL",
    category: "Merit-cum-Means",
    description:
      "Financial assistance for wards and widows of ex-servicemen and serving CAPF/AR personnel for professional courses.",
    benefit: "₹36,000/year (Boys), ₹42,000/year (Girls)",
    eligibilitySummary:
      "Wards/widows of CAPF/AR personnel, minimum 60% in qualifying exam, studying professional courses.",
    applicationStartDate: "2026-07-01",
    applicationEndDate: "2026-11-30",
    renewalAvailable: true,
    requiredDocuments: [
      "Marksheet",
      "Income Certificate",
      "Aadhaar Card",
      "Bank Passbook",
      "Service Certificate of Parent",
      "Bonafide Certificate",
    ],
    maxIncome: 600000,
    minPercentage: 60,
    eligibleCategories: ["GENERAL", "OBC", "SC", "ST", "EWS"],
    status: "OPEN",
  },
  {
    nspScholarshipId: "NSP-CS-MCM-002",
    name: "Central Sector Scheme of Scholarships for College and University Students",
    ministry: "Ministry of Education",
    level: "CENTRAL",
    category: "Merit",
    description:
      "Merit-based scholarship for students who score above the 80th percentile in Class 12 board exams and pursue higher education.",
    benefit: "₹12,000/year (UG), ₹20,000/year (PG)",
    eligibilitySummary:
      "Above 80th percentile in Class 12, family income ≤ ₹8,00,000, admitted to recognised institution.",
    applicationStartDate: "2026-08-01",
    applicationEndDate: "2026-12-31",
    renewalAvailable: true,
    requiredDocuments: [
      "Class 12 Marksheet",
      "Income Certificate",
      "Aadhaar Card",
      "Bank Passbook",
      "Admission Letter",
      "Bonafide Certificate",
    ],
    maxIncome: 800000,
    minPercentage: 80,
    eligibleCategories: ["GENERAL", "OBC", "SC", "ST", "EWS", "MINORITY"],
    status: "OPEN",
  },
  {
    nspScholarshipId: "NSP-SS-PM-003",
    name: "Post Matric Scholarship for SC Students",
    ministry: "Ministry of Social Justice & Empowerment",
    level: "CENTRAL",
    category: "Category-Based",
    description:
      "Financial assistance for SC students pursuing post-matriculation education including maintenance allowance and tuition fee.",
    benefit: "Full tuition fee + ₹3,800/month maintenance allowance (hosteller)",
    eligibilitySummary:
      "SC category, family income ≤ ₹2,50,000, pursuing post-matric or post-secondary course.",
    applicationStartDate: "2026-07-15",
    applicationEndDate: "2026-11-15",
    renewalAvailable: true,
    requiredDocuments: [
      "Marksheet",
      "Caste Certificate",
      "Income Certificate",
      "Aadhaar Card",
      "Bank Passbook",
      "Bonafide Certificate",
      "Fee Receipt",
    ],
    maxIncome: 250000,
    minPercentage: 0,
    eligibleCategories: ["SC"],
    status: "OPEN",
  },
  {
    nspScholarshipId: "NSP-SS-OBC-004",
    name: "Post Matric Scholarship for OBC Students",
    ministry: "Ministry of Social Justice & Empowerment",
    level: "CENTRAL",
    category: "Category-Based",
    description:
      "Scholarship for OBC students for post-matric courses to support access to higher education.",
    benefit: "₹50,000/year + maintenance allowance",
    eligibilitySummary:
      "OBC category (non-creamy layer), family income ≤ ₹3,00,000, minimum 50% marks.",
    applicationStartDate: "2026-07-01",
    applicationEndDate: "2026-10-31",
    renewalAvailable: true,
    requiredDocuments: [
      "Marksheet",
      "OBC Certificate",
      "Income Certificate",
      "Aadhaar Card",
      "Bank Passbook",
      "Passport Photo",
    ],
    maxIncome: 300000,
    minPercentage: 50,
    eligibleCategories: ["OBC"],
    status: "OPEN",
  },
  {
    nspScholarshipId: "NSP-SS-MIN-005",
    name: "Merit-cum-Means Scholarship for Minorities",
    ministry: "Ministry of Minority Affairs",
    level: "CENTRAL",
    category: "Minority",
    description:
      "Scholarship for meritorious students from minority communities pursuing professional/technical courses.",
    benefit: "Full course fee (max ₹20,000) + ₹1,000/month maintenance",
    eligibilitySummary:
      "Minority community, family income ≤ ₹2,50,000, minimum 50% marks in qualifying exam.",
    applicationStartDate: "2026-08-01",
    applicationEndDate: "2026-11-30",
    renewalAvailable: false,
    requiredDocuments: [
      "Marksheet",
      "Minority Certificate",
      "Income Certificate",
      "Aadhaar Card",
      "Bank Passbook",
      "Community Certificate",
    ],
    maxIncome: 250000,
    minPercentage: 50,
    eligibleCategories: ["MINORITY"],
    status: "OPEN",
  },
  {
    nspScholarshipId: "NSP-TN-STATE-006",
    name: "Tamil Nadu BC/MBC Post-Matric Scholarship",
    ministry: "BC, MBC & Minorities Welfare Department, Govt. of Tamil Nadu",
    level: "STATE",
    category: "State-Level",
    description:
      "State scholarship for BC/MBC students of Tamil Nadu pursuing post-matric education in recognised institutions within the state.",
    benefit: "₹30,000/year + hostel allowance",
    eligibilitySummary:
      "BC/MBC category, domicile of Tamil Nadu, family income ≤ ₹2,00,000, regular college attendance.",
    applicationStartDate: "2026-07-01",
    applicationEndDate: "2026-10-15",
    renewalAvailable: true,
    requiredDocuments: [
      "Marksheet",
      "Community Certificate",
      "Income Certificate",
      "Aadhaar Card",
      "Bank Passbook",
      "Bonafide Certificate",
      "Nativity Certificate",
    ],
    maxIncome: 200000,
    minPercentage: 45,
    eligibleCategories: ["OBC", "BC", "MBC"],
    status: "OPEN",
  },
  {
    nspScholarshipId: "NSP-CS-DISABLE-007",
    name: "Pre-Matric Scholarship for Students with Disabilities",
    ministry: "Ministry of Social Justice & Empowerment",
    level: "CENTRAL",
    category: "Disability",
    description:
      "Scholarship for differently-abled students (40% or more disability) studying in Classes 9 and 10.",
    benefit: "₹8,000/year (Day Scholar), ₹12,000/year (Hosteller)",
    eligibilitySummary:
      "Students with 40%+ disability, family income ≤ ₹2,50,000, studying Class 9/10 in recognised school.",
    applicationStartDate: "2026-09-01",
    applicationEndDate: "2027-01-31",
    renewalAvailable: true,
    requiredDocuments: [
      "Marksheet",
      "Disability Certificate",
      "Income Certificate",
      "Aadhaar Card",
      "Bank Passbook",
    ],
    maxIncome: 250000,
    minPercentage: 0,
    eligibleCategories: ["GENERAL", "OBC", "SC", "ST", "EWS", "MINORITY"],
    status: "UPCOMING",
  },
  {
    nspScholarshipId: "NSP-CS-GIRLS-008",
    name: "AICTE Pragati Scholarship for Girls",
    ministry: "All India Council for Technical Education (AICTE)",
    level: "CENTRAL",
    category: "Gender-Based",
    description:
      "Scholarship to support girl students pursuing technical education in AICTE-approved institutions.",
    benefit: "₹50,000/year (up to 4 years)",
    eligibilitySummary:
      "Girl students admitted to 1st year of AICTE-approved degree/diploma programme, family income ≤ ₹8,00,000.",
    applicationStartDate: "2026-08-01",
    applicationEndDate: "2026-12-15",
    renewalAvailable: true,
    requiredDocuments: [
      "Class 12 Marksheet",
      "Admission Letter",
      "Income Certificate",
      "Aadhaar Card",
      "Bank Passbook",
      "Passport Photo",
    ],
    maxIncome: 800000,
    minPercentage: 50,
    eligibleCategories: ["GENERAL", "OBC", "SC", "ST", "EWS", "MINORITY"],
    status: "OPEN",
  },
];

// ─── Mock Demo Applicant ─────────────────────────────────────────────────────

export const MOCK_NSP_DEMO_APPLICANT: NSPApplicant = {
  nspApplicantId: "NSP-APP-2026-TN-004321",
  fullName: "Ananya Ramesh",
  dateOfBirth: "2005-11-15",
  gender: "Female",
  aadhaarLast4: "4321",
  mobile: "+91 98765 43210",
  email: "ananya.ramesh@example.com",
  state: "Tamil Nadu",
  district: "Chennai",
  category: "OBC",
  institution: "Madras Institute of Technology",
  course: "B.Tech Computer Technology",
  yearOfStudy: 2,
  previousPercentage: 91.5,
  annualFamilyIncome: 220000,
  bankAccount: "XXXXXX0123",
  ifsc: "SBIN0001234",
};

// ─── Mock Application Record (demo) ─────────────────────────────────────────

export function createMockNSPApplication(
  scholarshipId: string,
  applicant: NSPApplicant
): NSPApplicationRecord {
  const now = new Date().toISOString();
  return {
    applicationId: `NSP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    nspScholarshipId: scholarshipId,
    applicant,
    stage: "SUBMITTED",
    submittedAt: now,
    lastUpdatedAt: now,
    remarks: ["Application received via Scheme Setu AI gateway."],
  };
}

// ─── Stage Advancement (deterministic demo) ──────────────────────────────────

const STAGE_ORDER: NSPApplicationStage[] = [
  "SUBMITTED",
  "INSTITUTE_VERIFICATION",
  "DISTRICT_VERIFICATION",
  "STATE_VERIFICATION",
  "CENTRAL_REVIEW",
  "APPROVED",
  "SCHOLARSHIP_DISBURSED",
];

const STAGE_REMARKS: Record<NSPApplicationStage, string> = {
  SUBMITTED: "Application received and validated.",
  INSTITUTE_VERIFICATION: "Forwarded to institution nodal officer for verification.",
  DISTRICT_VERIFICATION: "Institute verification complete. Forwarded to district authority.",
  STATE_VERIFICATION: "District verification complete. Forwarded to state department.",
  CENTRAL_REVIEW: "State verification complete. Under central ministry review.",
  APPROVED: "Application approved for scholarship disbursement.",
  SCHOLARSHIP_DISBURSED: "Scholarship amount credited to applicant's bank account.",
  REJECTED: "Application rejected.",
};

export function advanceNSPApplicationStage(
  record: NSPApplicationRecord
): NSPApplicationRecord {
  const currentIdx = STAGE_ORDER.indexOf(record.stage);
  if (currentIdx < 0 || currentIdx >= STAGE_ORDER.length - 1) {
    return record;
  }
  const nextStage = STAGE_ORDER[currentIdx + 1];
  const now = new Date().toISOString();
  return {
    ...record,
    stage: nextStage,
    lastUpdatedAt: now,
    remarks: [...record.remarks, STAGE_REMARKS[nextStage]],
    ...(nextStage === "SCHOLARSHIP_DISBURSED"
      ? { disbursementAmount: 50000, disbursementDate: now }
      : {}),
  };
}
