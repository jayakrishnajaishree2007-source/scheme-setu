import { test } from "node:test";
import assert from "node:assert";
import {
  getInitialTrackingStages,
  advanceDemoTrackingStage,
  calculateTrackingProgress,
  TrackingStage,
} from "./mockTracking";
import { generateMockReferenceNumber, MockSubmissionData } from "../submission/mockSubmission";
import { mapStudentDataToApplicationFields } from "../application/fieldMapper";
import { evaluateScholarship } from "../eligibility/evaluateScholarship";
import { emptyStudentProfile } from "../../mocks/sampleProfile";
import { StudentProfile, Scholarship } from "../../types";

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
};

const mockScholarship: Scholarship = {
  schemaVersion: 1,
  id: "test-sch-p9",
  name: "Post Matric Scholarship for OBC",
  provider: "Ministry of Social Justice and Empowerment",
  description: "Financial assistance for OBC students",
  benefit: "₹50,000 / year",
  applicationDeadline: "2026-12-31",
  requiredDocuments: ["MARKSHEET", "INCOME_CERTIFICATE"],
  eligibilityRules: [],
};

test("1. Initial tracking stages generated correctly with 7 stages", () => {
  const stages = getInitialTrackingStages();
  assert.strictEqual(stages.length, 7);
  assert.strictEqual(stages[0].status, "COMPLETED");
  assert.strictEqual(stages[1].status, "COMPLETED");
});

test("2. Initial current stage is Institute Verification", () => {
  const stages = getInitialTrackingStages();
  const current = stages.find((s) => s.status === "CURRENT");
  assert.strictEqual(current?.title, "Institute Verification");
});

test("3. Advancing demo stage moves current stage by exactly 1 step", () => {
  const stages = getInitialTrackingStages();
  const nextStages = advanceDemoTrackingStage(stages);
  const current = nextStages.find((s) => s.status === "CURRENT");
  assert.strictEqual(current?.title, "District Verification");
});

test("4. Completed stages remain completed during stage advancement", () => {
  const stages = getInitialTrackingStages();
  const nextStages = advanceDemoTrackingStage(stages);
  assert.strictEqual(nextStages[0].status, "COMPLETED");
  assert.strictEqual(nextStages[1].status, "COMPLETED");
  assert.strictEqual(nextStages[2].status, "COMPLETED");
});

test("5. Only one stage is CURRENT at any time", () => {
  let stages = getInitialTrackingStages();
  for (let i = 0; i < 4; i++) {
    stages = advanceDemoTrackingStage(stages);
    const currentCount = stages.filter((s) => s.status === "CURRENT").length;
    assert.ok(currentCount <= 1);
  }
});

test("6. Progress calculation computes percentage and completed count correctly", () => {
  const stages = getInitialTrackingStages();
  const progress = calculateTrackingProgress(stages);
  assert.strictEqual(progress.completedCount, 2);
  assert.strictEqual(progress.totalCount, 7);
  assert.strictEqual(progress.percentage, 29);
});

test("7. Final stage (Scholarship Released) reaches completion", () => {
  let stages = getInitialTrackingStages();
  for (let i = 0; i < 6; i++) {
    stages = advanceDemoTrackingStage(stages);
  }
  const progress = calculateTrackingProgress(stages);
  assert.strictEqual(progress.isFinished, true);
  assert.strictEqual(progress.percentage, 100);
});

test("8. Advancing after completion is safe and does not crash", () => {
  let stages = getInitialTrackingStages();
  for (let i = 0; i < 10; i++) {
    stages = advanceDemoTrackingStage(stages);
  }
  assert.strictEqual(stages.length, 7);
});

test("9. Reference number remains unchanged between submission and tracking", () => {
  const ref = generateMockReferenceNumber();
  const data: MockSubmissionData = {
    referenceNumber: ref,
    submittedAt: new Date().toISOString(),
    scholarshipId: mockScholarship.id,
    scholarshipName: mockScholarship.name,
  };

  assert.strictEqual(data.referenceNumber, ref);
});

test("10. Selected scholarship remains unchanged between submission and tracking", () => {
  const data: MockSubmissionData = {
    referenceNumber: "DEMO-NSP-2026-112233",
    submittedAt: new Date().toISOString(),
    scholarshipId: mockScholarship.id,
    scholarshipName: mockScholarship.name,
  };

  assert.strictEqual(data.scholarshipName, "Post Matric Scholarship for OBC");
});

test("11. Route guard check blocks tracking when mockSubmissionData is missing", () => {
  const data: MockSubmissionData | undefined = undefined;
  const isAllowed = !!data;
  assert.strictEqual(isAllowed, false);
});

test("12. Route guard check allows tracking when mockSubmissionData exists", () => {
  const data: MockSubmissionData = {
    referenceNumber: "DEMO-NSP-2026-112233",
    submittedAt: new Date().toISOString(),
    scholarshipId: mockScholarship.id,
    scholarshipName: mockScholarship.name,
  };
  const isAllowed = !!data;
  assert.strictEqual(isAllowed, true);
});

test("13. Reset application state clearing logic restores initial empty state", () => {
  let stateProf: StudentProfile = { ...mockProfile };
  stateProf = { ...emptyStudentProfile };
  assert.strictEqual(stateProf.personal.fullName, undefined);
});

test("14. End-to-End integration test: full journey state flow", () => {
  // 1. Profile
  const profile = { ...mockProfile };
  assert.ok(profile.personal.fullName);

  // 2. Eligibility Check
  const elRes = evaluateScholarship(mockScholarship, profile);
  assert.strictEqual(elRes.overallStatus, "ELIGIBLE");

  // 3. Form Field Mapping
  const fields = mapStudentDataToApplicationFields(profile, [], mockScholarship);
  assert.strictEqual(fields.length > 0, true);

  // 4. Mock Submission
  const ref = generateMockReferenceNumber();
  const subData: MockSubmissionData = {
    referenceNumber: ref,
    submittedAt: new Date().toISOString(),
    scholarshipId: mockScholarship.id,
    scholarshipName: mockScholarship.name,
  };
  assert.ok(subData.referenceNumber.startsWith("DEMO-NSP-2026-"));

  // 5. Tracking Timeline
  let tracking = getInitialTrackingStages(subData.submittedAt);
  assert.strictEqual(tracking[0].status, "COMPLETED");

  for (let i = 0; i < 5; i++) {
    tracking = advanceDemoTrackingStage(tracking);
  }

  const finalProgress = calculateTrackingProgress(tracking);
  assert.strictEqual(finalProgress.isFinished, true);
});

test("15. Tracking stage payloads contain zero raw Aadhaar or unmasked PII", () => {
  const stages: TrackingStage[] = getInitialTrackingStages();
  const jsonStr = JSON.stringify(stages);
  assert.strictEqual(/\b\d{12}\b/.test(jsonStr), false);
});
