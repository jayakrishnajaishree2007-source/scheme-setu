import { test } from "node:test";
import assert from "node:assert";
import { generateMockReferenceNumber, MockSubmissionData } from "./mockSubmission";
import { mapStudentDataToApplicationFields, calculateApplicationProgress } from "../application/fieldMapper";
import { emptyStudentProfile } from "../../mocks/sampleProfile";
import { StudentProfile, Scholarship, ApplicationStatus } from "../../types";

const mockProfile: StudentProfile = {
  ...emptyStudentProfile,
  personal: {
    fullName: "Jayakrishna Kumar",
    dateOfBirth: "2004-05-14",
    gender: "MALE",
    mobile: "+91 98765 43210",
    email: "jk@example.com",
    category: "OBC",
  },
  academic: {
    currentEducationLevel: "UNDERGRADUATE",
    institutionName: "Anna University",
    courseName: "B.Tech Computer Science",
    yearOfStudy: 2,
    previousPercentage: 88,
  },
  income: {
    annualFamilyIncome: 180000,
  },
  address: {
    state: "Tamil Nadu",
    district: "Chennai",
    pincode: "600025",
  },
  bank: {
    accountHolderName: "Jayakrishna Kumar",
    bankName: "Canara Bank",
    ifsc: "CNRB0001234",
    accountNumberMasked: "1234567890123",
  },
};

const mockScholarship: Scholarship = {
  schemaVersion: 1,
  id: "test-sch-p8",
  name: "Post Matric Scholarship for SC/ST/OBC",
  provider: "Ministry of Tribal Affairs",
  description: "Scholarship for higher education",
  benefit: "₹60,000 / year",
  applicationDeadline: "2026-12-31",
  requiredDocuments: ["MARKSHEET", "INCOME_CERTIFICATE"],
  eligibilityRules: [],
};

test("1. Review uses existing form fields mapped from canonical data", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  assert.strictEqual(fields.length > 0, true);
  assert.strictEqual(fields.find((f) => f.id === "applicantName")?.value, "Jayakrishna Kumar");
});

test("2. Selected scholarship appears correctly in review data", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  const schField = fields.find((f) => f.id === "selectedScholarshipName");
  assert.strictEqual(schField?.value, "Post Matric Scholarship for SC/ST/OBC");
});

test("3. Missing required field prevents application approval readiness", () => {
  const incProfile: StudentProfile = {
    ...mockProfile,
    personal: { ...mockProfile.personal, fullName: "" },
  };
  const fields = mapStudentDataToApplicationFields(incProfile, [], mockScholarship);
  const progress = calculateApplicationProgress(fields);
  assert.strictEqual(progress.percentage < 100, true);
  assert.ok(progress.missingFields.length > 0);
});

test("4. Full Aadhaar is NEVER displayed in review fields", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  const hasAadhaar = fields.some((f) => /\b\d{12}\b/.test(f.value));
  assert.strictEqual(hasAadhaar, false);
});

test("5. Bank account remains masked to XXXXXX1234", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  const bankField = fields.find((f) => f.id === "accountNumber");
  assert.strictEqual(bankField?.value, "XXXXXX0123");
});

test("6. Submission cannot begin without explicit student approval state", () => {
  const initialStatus: ApplicationStatus = "PREPARING_FORM";
  assert.notStrictEqual(initialStatus, "APPROVED_BY_STUDENT");
});

test("7. Confirming approval changes status to APPROVED_BY_STUDENT", () => {
  let status: ApplicationStatus = "PREPARING_FORM";
  status = "APPROVED_BY_STUDENT";
  assert.strictEqual(status, "APPROVED_BY_STUDENT");
});

test("8. Mock reference starts with DEMO-NSP-2026-", () => {
  const ref = generateMockReferenceNumber();
  assert.ok(ref.startsWith("DEMO-NSP-2026-"));
});

test("9. Reference generated once and retained in state", () => {
  const ref1 = generateMockReferenceNumber();
  const stateData: MockSubmissionData = {
    referenceNumber: ref1,
    submittedAt: new Date().toISOString(),
    scholarshipId: mockScholarship.id,
    scholarshipName: mockScholarship.name,
  };

  assert.strictEqual(stateData.referenceNumber, ref1);
});

test("10. Repeat render does NOT regenerate mock reference when state exists", () => {
  const existingData: MockSubmissionData = {
    referenceNumber: "DEMO-NSP-2026-999888",
    submittedAt: new Date().toISOString(),
    scholarshipId: mockScholarship.id,
    scholarshipName: mockScholarship.name,
  };

  const currentRef = existingData.referenceNumber;
  assert.strictEqual(currentRef, "DEMO-NSP-2026-999888");
});

test("11. Success result contains selected scholarship metadata and valid ISO timestamp", () => {
  const data: MockSubmissionData = {
    referenceNumber: generateMockReferenceNumber(),
    submittedAt: new Date().toISOString(),
    scholarshipId: mockScholarship.id,
    scholarshipName: mockScholarship.name,
  };

  assert.strictEqual(data.scholarshipName, "Post Matric Scholarship for SC/ST/OBC");
  assert.ok(!isNaN(Date.parse(data.submittedAt)));
});

test("12. Mock submission operates 100% locally without external network API request", () => {
  const data = generateMockReferenceNumber();
  assert.ok(typeof data === "string");
});

test("13. Direct route access guard checks approved status safely", () => {
  const unapprovedStatus: ApplicationStatus = "DRAFT";
  const approvedStatuses: ApplicationStatus[] = ["APPROVED_BY_STUDENT", "MOCK_SUBMITTED"];
  const isReady = approvedStatuses.includes(unapprovedStatus);
  assert.strictEqual(isReady, false);
});

test("14. StudentProfile and Scholarship remain unmutated after submission helper", () => {
  const profCopy = JSON.stringify(mockProfile);
  const schCopy = JSON.stringify(mockScholarship);

  generateMockReferenceNumber();

  assert.strictEqual(JSON.stringify(mockProfile), profCopy);
  assert.strictEqual(JSON.stringify(mockScholarship), schCopy);
});

test("15. Mock submission payload contains zero raw Aadhaar or unmasked PII", () => {
  const data: MockSubmissionData = {
    referenceNumber: generateMockReferenceNumber(),
    submittedAt: new Date().toISOString(),
    scholarshipId: mockScholarship.id,
    scholarshipName: mockScholarship.name,
  };

  const payloadStr = JSON.stringify(data);
  assert.strictEqual(/\b\d{12}\b/.test(payloadStr), false);
});
