import { test } from "node:test";
import assert from "node:assert";
import { evaluateRule } from "./evaluateRule";
import { evaluateScholarship } from "./evaluateScholarship";
import { evaluateEligibility } from "./engine";
import { validateScholarshipSchema } from "../../data/scholarships/validation";
import { emptyStudentProfile } from "../../mocks/sampleProfile";
import { StudentProfile, Scholarship, EligibilityRule } from "../../types";

const baseProfile: StudentProfile = {
  ...emptyStudentProfile,
  personal: {
    fullName: "Jayakrishna Kumar",
    dateOfBirth: "2004-05-14",
    gender: "MALE",
    category: "OBC",
    disabilityStatus: "NONE",
  },
  academic: {
    currentEducationLevel: "UNDERGRADUATE",
    institutionName: "Anna University",
    courseName: "B.Tech Computer Science",
    yearOfStudy: 2,
    previousPercentage: 85,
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

test("1. Operator EQUALS passes for matching string values", () => {
  const rule: EligibilityRule = { id: "r1", field: "address.state", operator: "EQUALS", value: "Tamil Nadu", required: true, description: "Must be in Tamil Nadu" };
  const res = evaluateRule(rule, baseProfile);
  assert.strictEqual(res.status, "PASS");
});

test("2. Operator NOT_EQUALS passes for non-matching string values", () => {
  const rule: EligibilityRule = { id: "r2", field: "address.state", operator: "NOT_EQUALS", value: "Kerala", required: true, description: "Not in Kerala" };
  const res = evaluateRule(rule, baseProfile);
  assert.strictEqual(res.status, "PASS");
});

test("3. Operator IN passes when profile value is inside array", () => {
  const rule: EligibilityRule = { id: "r3", field: "personal.category", operator: "IN", value: ["OBC", "SC", "ST"], required: true, description: "Reserved category" };
  const res = evaluateRule(rule, baseProfile);
  assert.strictEqual(res.status, "PASS");
});

test("4. Operator NOT_IN passes when profile value is NOT inside array", () => {
  const rule: EligibilityRule = { id: "r4", field: "personal.category", operator: "NOT_IN", value: ["GENERAL"], required: true, description: "Not General category" };
  const res = evaluateRule(rule, baseProfile);
  assert.strictEqual(res.status, "PASS");
});

test("5. Operator GREATER_THAN passes for larger numeric value", () => {
  const rule: EligibilityRule = { id: "r5", field: "academic.previousPercentage", operator: "GREATER_THAN", value: 80, required: true, description: "> 80% marks" };
  const res = evaluateRule(rule, baseProfile);
  assert.strictEqual(res.status, "PASS");
});

test("6. Operator GREATER_THAN_OR_EQUAL passes for equal numeric value", () => {
  const rule: EligibilityRule = { id: "r6", field: "academic.previousPercentage", operator: "GREATER_THAN_OR_EQUAL", value: 85, required: true, description: ">= 85% marks" };
  const res = evaluateRule(rule, baseProfile);
  assert.strictEqual(res.status, "PASS");
});

test("7. Operator LESS_THAN passes for smaller numeric value", () => {
  const rule: EligibilityRule = { id: "r7", field: "income.annualFamilyIncome", operator: "LESS_THAN", value: 250000, required: true, description: "< ₹2,50,000" };
  const res = evaluateRule(rule, baseProfile);
  assert.strictEqual(res.status, "PASS");
});

test("8. Operator LESS_THAN_OR_EQUAL passes for equal numeric value", () => {
  const rule: EligibilityRule = { id: "r8", field: "income.annualFamilyIncome", operator: "LESS_THAN_OR_EQUAL", value: 180000, required: true, description: "<= ₹1,80,000" };
  const res = evaluateRule(rule, baseProfile);
  assert.strictEqual(res.status, "PASS");
});

test("9. Operator BETWEEN passes when numeric value is within range", () => {
  const rule: EligibilityRule = { id: "r9", field: "income.annualFamilyIncome", operator: "BETWEEN", value: [100000, 200000], required: true, description: "Income ₹1L - ₹2L" };
  const res = evaluateRule(rule, baseProfile);
  assert.strictEqual(res.status, "PASS");
});

test("10. Operator EXISTS passes when field is populated", () => {
  const rule: EligibilityRule = { id: "r10", field: "personal.fullName", operator: "EXISTS", required: true, description: "Full Name exists" };
  const res = evaluateRule(rule, baseProfile);
  assert.strictEqual(res.status, "PASS");
});

test("11. Operator NOT_EXISTS passes when field is missing", () => {
  const rule: EligibilityRule = { id: "r11", field: "preferences.disabilityCertificateNo", operator: "NOT_EXISTS", required: false, description: "No disability cert" };
  const res = evaluateRule(rule, baseProfile);
  assert.strictEqual(res.status, "PASS");
});

test("12. Missing profile field returns UNKNOWN status", () => {
  const emptyProf: StudentProfile = { ...emptyStudentProfile };
  const rule: EligibilityRule = { id: "r12", field: "income.annualFamilyIncome", operator: "LESS_THAN_OR_EQUAL", value: 250000, required: true, description: "Income limit" };
  const res = evaluateRule(rule, emptyProf);
  assert.strictEqual(res.status, "UNKNOWN");
});

test("13. Invalid numeric value returns UNKNOWN safety result", () => {
  const badProf: StudentProfile = { ...baseProfile, income: { annualFamilyIncome: undefined } };
  const rule: EligibilityRule = { id: "r13", field: "income.annualFamilyIncome", operator: "LESS_THAN", value: 250000, required: true, description: "Income limit" };
  const res = evaluateRule(rule, badProf);
  assert.strictEqual(res.status, "UNKNOWN");
});

test("14. All mandatory rules PASS produces ELIGIBLE status", () => {
  const sc: Scholarship = {
    schemaVersion: 1,
    id: "sc-1",
    name: "Test Scholarship 1",
    provider: "Test Provider",
    description: "Desc",
    benefit: "₹10,000",
    applicationDeadline: "2026-12-31",
    requiredDocuments: ["MARKSHEET"],
    eligibilityRules: [
      { id: "r1", field: "income.annualFamilyIncome", operator: "LESS_THAN_OR_EQUAL", value: 250000, required: true, description: "Income limit" },
      { id: "r2", field: "academic.previousPercentage", operator: "GREATER_THAN_OR_EQUAL", value: 75, required: true, description: "Marks limit" },
    ],
  };

  const res = evaluateScholarship(sc, baseProfile);
  assert.strictEqual(res.overallStatus, "ELIGIBLE");
  assert.strictEqual(res.passedRules.length, 2);
  assert.strictEqual(res.failedRules.length, 0);
});

test("15. One mandatory rule FAIL produces NOT_ELIGIBLE status", () => {
  const sc: Scholarship = {
    schemaVersion: 1,
    id: "sc-2",
    name: "Test Scholarship 2",
    provider: "Test Provider",
    description: "Desc",
    benefit: "₹10,000",
    applicationDeadline: "2026-12-31",
    requiredDocuments: ["MARKSHEET"],
    eligibilityRules: [
      { id: "r1", field: "academic.previousPercentage", operator: "GREATER_THAN_OR_EQUAL", value: 95, required: true, description: ">= 95% marks" },
    ],
  };

  const res = evaluateScholarship(sc, baseProfile);
  assert.strictEqual(res.overallStatus, "NOT_ELIGIBLE");
  assert.strictEqual(res.failedRules.length, 1);
});

test("16. Mandatory rule UNKNOWN produces POSSIBLY_ELIGIBLE status", () => {
  const emptyProf: StudentProfile = { ...emptyStudentProfile };
  const sc: Scholarship = {
    schemaVersion: 1,
    id: "sc-3",
    name: "Test Scholarship 3",
    provider: "Test Provider",
    description: "Desc",
    benefit: "₹10,000",
    applicationDeadline: "2026-12-31",
    requiredDocuments: ["MARKSHEET"],
    eligibilityRules: [
      { id: "r1", field: "income.annualFamilyIncome", operator: "LESS_THAN_OR_EQUAL", value: 250000, required: true, description: "Income limit" },
    ],
  };

  const res = evaluateScholarship(sc, emptyProf);
  assert.strictEqual(res.overallStatus, "POSSIBLY_ELIGIBLE");
  assert.strictEqual(res.unknownRules.length, 1);
});

test("17. Optional rule failure does NOT disqualify ELIGIBLE status", () => {
  const sc: Scholarship = {
    schemaVersion: 1,
    id: "sc-4",
    name: "Test Scholarship 4",
    provider: "Test Provider",
    description: "Desc",
    benefit: "₹10,000",
    applicationDeadline: "2026-12-31",
    requiredDocuments: ["MARKSHEET"],
    eligibilityRules: [
      { id: "r1", field: "income.annualFamilyIncome", operator: "LESS_THAN_OR_EQUAL", value: 250000, required: true, description: "Mandatory income" },
      { id: "r2", field: "personal.category", operator: "EQUALS", value: "ST", required: false, description: "Optional preference for ST" },
    ],
  };

  const res = evaluateScholarship(sc, baseProfile); // baseProfile is OBC
  assert.strictEqual(res.overallStatus, "ELIGIBLE");
});

test("18. Exclusion rule trigger produces NOT_ELIGIBLE status", () => {
  const sc: Scholarship = {
    schemaVersion: 1,
    id: "sc-5",
    name: "Test Scholarship 5",
    provider: "Test Provider",
    description: "Desc",
    benefit: "₹10,000",
    applicationDeadline: "2026-12-31",
    requiredDocuments: ["MARKSHEET"],
    eligibilityRules: [
      { id: "r1", field: "address.state", operator: "EQUALS", value: "Tamil Nadu", required: true, description: "Exclude Tamil Nadu applicants", isExclusion: true },
    ],
  };

  const res = evaluateScholarship(sc, baseProfile);
  assert.strictEqual(res.overallStatus, "NOT_ELIGIBLE");
});

test("19. ELIGIBLE scholarships rank above POSSIBLY_ELIGIBLE scholarships", () => {
  const scEligible: Scholarship = {
    schemaVersion: 1,
    id: "sc-el",
    name: "Eligible Match",
    provider: "P1",
    description: "D",
    benefit: "B",
    applicationDeadline: "D",
    requiredDocuments: ["MARKSHEET"],
    eligibilityRules: [
      { id: "r1", field: "income.annualFamilyIncome", operator: "LESS_THAN_OR_EQUAL", value: 250000, required: true, description: "Income" },
    ],
  };

  const scPossible: Scholarship = {
    schemaVersion: 1,
    id: "sc-pos",
    name: "Possible Match",
    provider: "P2",
    description: "D",
    benefit: "B",
    applicationDeadline: "D",
    requiredDocuments: ["MARKSHEET"],
    eligibilityRules: [
      { id: "r2", field: "preferences.minorityStatus", operator: "EQUALS", value: "MINORITY", required: true, description: "Minority Status" },
    ],
  };

  const evalRes = evaluateEligibility([scPossible, scEligible], baseProfile);
  assert.strictEqual(evalRes[0].scholarship.id, "sc-el");
  assert.strictEqual(evalRes[0].overallStatus, "ELIGIBLE");
  assert.strictEqual(evalRes[1].overallStatus, "POSSIBLY_ELIGIBLE");
});

test("20. StudentProfile and Scholarship are NOT mutated during evaluation", () => {
  const profCopy = JSON.stringify(baseProfile);
  const sc: Scholarship = {
    schemaVersion: 1,
    id: "sc-mut",
    name: "Immutability Test",
    provider: "P",
    description: "D",
    benefit: "B",
    applicationDeadline: "D",
    requiredDocuments: ["MARKSHEET"],
    eligibilityRules: [{ id: "r1", field: "income.annualFamilyIncome", operator: "LESS_THAN_OR_EQUAL", value: 250000, required: true, description: "Inc" }],
  };
  const scCopy = JSON.stringify(sc);

  evaluateScholarship(sc, baseProfile);

  assert.strictEqual(JSON.stringify(baseProfile), profCopy);
  assert.strictEqual(JSON.stringify(sc), scCopy);
});

test("21. Eligibility result objects are JSON serializable", () => {
  const sc: Scholarship = {
    schemaVersion: 1,
    id: "sc-ser",
    name: "Serialization Test",
    provider: "P",
    description: "D",
    benefit: "B",
    applicationDeadline: "D",
    requiredDocuments: ["MARKSHEET"],
    eligibilityRules: [{ id: "r1", field: "income.annualFamilyIncome", operator: "LESS_THAN_OR_EQUAL", value: 250000, required: true, description: "Inc" }],
  };

  const res = evaluateScholarship(sc, baseProfile);
  const json = JSON.stringify(res);
  assert.doesNotThrow(() => JSON.parse(json));
});

test("22. Schema validation catches invalid operators or missing fields", () => {
  const badSc = {
    schemaVersion: 1,
    id: "sc-bad",
    name: "Bad Schema",
    provider: "P",
    description: "D",
    benefit: "B",
    applicationDeadline: "D",
    requiredDocuments: ["MARKSHEET" as const],
    eligibilityRules: [
      { id: "r1", field: "income.annualFamilyIncome", operator: "MAGIC_OPERATOR" as never, required: true, description: "Bad op" },
    ],
  };

  const valRes = validateScholarshipSchema(badSc);
  assert.strictEqual(valRes.valid, false);
  assert.strictEqual(valRes.errors.length, 2);
});
