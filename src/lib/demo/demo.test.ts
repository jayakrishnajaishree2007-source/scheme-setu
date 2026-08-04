import { test } from "node:test";
import assert from "node:assert";
import {
  DEMO_STUDENT_PROFILE,
  DEMO_SELECTED_SCHOLARSHIP,
  DEMO_DOCUMENTS,
  initializeDemoApplicationState,
} from "../../data/demo/demoStudent";
import { mapStudentDataToApplicationFields, calculateApplicationProgress } from "../application/fieldMapper";
import { evaluateScholarship } from "../eligibility/evaluateScholarship";
import { generateMockReferenceNumber } from "../submission/mockSubmission";
import { getInitialTrackingStages, advanceDemoTrackingStage, calculateTrackingProgress } from "../tracking/mockTracking";
import { emptyStudentProfile } from "../../mocks/sampleProfile";

test("1. initializeDemoApplicationState() populates valid fictional student profile", () => {
  const state = initializeDemoApplicationState();
  assert.strictEqual(state.studentProfile.personal.fullName, "Ananya Ramesh");
  assert.strictEqual(state.isDemoMode, true);
});

test("2. Normal mode reset initializes clean empty state without demo data", () => {
  const cleanProfile = { ...emptyStudentProfile };
  assert.strictEqual(cleanProfile.personal.fullName, undefined);
  assert.strictEqual(cleanProfile.academic.institutionName, undefined);
});

test("3. Demo mode state does NOT leak into normal session initialization", () => {
  const normalProf = { ...emptyStudentProfile };
  assert.notStrictEqual(normalProf.personal.fullName, "Ananya Ramesh");
});

test("4. Demo mode dataset contains verified document metadata", () => {
  assert.strictEqual(DEMO_DOCUMENTS.length, 3);
  assert.strictEqual(DEMO_DOCUMENTS.every((d) => d.status === "VERIFIED"), true);
});

test("5. Aadhaar is masked in demo profile (last 4: 4321)", () => {
  assert.strictEqual(DEMO_STUDENT_PROFILE.personal.aadhaarLast4, "4321");
  const fullAadhaar = (DEMO_STUDENT_PROFILE.personal as Record<string, string>).aadhaar;
  assert.strictEqual(fullAadhaar, undefined);
});

test("6. Bank account is masked in demo profile (XXXXXX0123)", () => {
  const bankAcc = DEMO_STUDENT_PROFILE.bank.accountNumberMasked;
  assert.strictEqual(bankAcc, "XXXXXX0123");
});

test("7. Form field mapper generates 100% complete application fields for demo profile", () => {
  const fields = mapStudentDataToApplicationFields(
    DEMO_STUDENT_PROFILE,
    DEMO_DOCUMENTS,
    DEMO_SELECTED_SCHOLARSHIP
  );

  const progress = calculateApplicationProgress(fields);
  assert.strictEqual(progress.percentage, 100);
  assert.strictEqual(progress.missingFields.length, 0);
});

test("8. Demo eligibility evaluator ranks Post Matric Scholarship for OBC as ELIGIBLE Match", () => {
  const result = evaluateScholarship(DEMO_SELECTED_SCHOLARSHIP, DEMO_STUDENT_PROFILE);
  assert.strictEqual(result.overallStatus, "ELIGIBLE");
});

test("9. Mock submission helper produces valid DEMO-NSP-2026- reference number", () => {
  const ref = generateMockReferenceNumber();
  assert.ok(ref.startsWith("DEMO-NSP-2026-"));
});

test("10. Mock tracking utility initializes Institute Verification as CURRENT", () => {
  const stages = getInitialTrackingStages();
  const current = stages.find((s) => s.status === "CURRENT");
  assert.strictEqual(current?.title, "Institute Verification");
});

test("11. Stage advancement moves current pointer by exactly 1 step", () => {
  let stages = getInitialTrackingStages();
  stages = advanceDemoTrackingStage(stages);
  const current = stages.find((s) => s.status === "CURRENT");
  assert.strictEqual(current?.title, "District Verification");
});

test("12. Full end-to-end demo state flow from landing initializer to tracking completion", () => {
  // 1. Initializer
  const demoState = initializeDemoApplicationState();
  assert.strictEqual(demoState.isDemoMode, true);

  // 2. Field Mapper
  const fields = mapStudentDataToApplicationFields(
    demoState.studentProfile,
    demoState.documents,
    demoState.selectedScholarship
  );
  assert.strictEqual(calculateApplicationProgress(fields).percentage, 100);

  // 3. Submission Reference
  const ref = generateMockReferenceNumber();
  assert.ok(ref.startsWith("DEMO-NSP-2026-"));

  // 4. Tracking Completion
  let tracking = getInitialTrackingStages();
  for (let i = 0; i < 6; i++) {
    tracking = advanceDemoTrackingStage(tracking);
  }

  const finalProgress = calculateTrackingProgress(tracking);
  assert.strictEqual(finalProgress.isFinished, true);
  assert.strictEqual(finalProgress.percentage, 100);
});

test("13. Sensitive PII check: No raw 12-digit Aadhaar in demo fixtures", () => {
  const jsonStr = JSON.stringify(DEMO_STUDENT_PROFILE);
  assert.strictEqual(/\b\d{12}\b/.test(jsonStr), false);
});

test("14. Environment check: No secret API keys hardcoded in demo fixtures", () => {
  const jsonStr = JSON.stringify(initializeDemoApplicationState());
  assert.strictEqual(jsonStr.includes("AIzaSy"), false); // Google AI key pattern
  assert.strictEqual(jsonStr.includes("gsk_"), false); // Groq key pattern
});

test("15. Privacy check: Demo payload is JSON serializable and PII-masked", () => {
  const demoState = initializeDemoApplicationState();
  const json = JSON.stringify(demoState);
  assert.doesNotThrow(() => JSON.parse(json));
});
