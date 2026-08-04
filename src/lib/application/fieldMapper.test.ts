import { test } from "node:test";
import assert from "node:assert";
import { mapStudentDataToApplicationFields, calculateApplicationProgress } from "./fieldMapper";
import { emptyStudentProfile } from "../../mocks/sampleProfile";
import { StudentProfile, Scholarship } from "../../types";

const mockProfile: StudentProfile = {
  ...emptyStudentProfile,
  personal: {
    fullName: "Ananya Ramesh",
    dateOfBirth: "2005-11-15",
    gender: "FEMALE",
    mobile: "+91 98765 43210",
    email: "ananya@example.com",
    category: "OBC",
  },
  academic: {
    currentEducationLevel: "UNDERGRADUATE",
    institutionName: "Madras Institute of Technology",
    courseName: "B.Tech Computer Technology",
    yearOfStudy: 2,
    previousPercentage: 91.5,
  },
  income: {
    annualFamilyIncome: 220000,
  },
  address: {
    state: "Tamil Nadu",
    district: "Chennai",
    pincode: "600044",
  },
  bank: {
    accountHolderName: "Ananya Ramesh",
    bankName: "State Bank of India",
    ifsc: "SBIN0001234",
    accountNumberMasked: "9876543210123",
  },
};

const mockScholarship: Scholarship = {
  schemaVersion: 1,
  id: "test-sch-1",
  name: "Post Matric Scholarship for OBC",
  provider: "Ministry of Social Justice and Empowerment",
  description: "Financial assistance for OBC students",
  benefit: "₹50,000 / year",
  applicationDeadline: "2026-11-30",
  requiredDocuments: ["MARKSHEET", "INCOME_CERTIFICATE", "COMMUNITY_CERTIFICATE"],
  eligibilityRules: [],
};

test("1. Profile Name maps correctly to Applicant Name", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  const nameField = fields.find((f) => f.id === "applicantName");
  assert.strictEqual(nameField?.value, "Ananya Ramesh");
  assert.strictEqual(nameField?.status, "AUTO_FILLED");
});

test("2. DOB maps correctly to Date of Birth", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  const dobField = fields.find((f) => f.id === "dateOfBirth");
  assert.strictEqual(dobField?.value, "2005-11-15");
});

test("3. Category maps correctly to Category / Community", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  const catField = fields.find((f) => f.id === "category");
  assert.strictEqual(catField?.value, "OBC");
});

test("4. Academic information maps correctly", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  assert.strictEqual(fields.find((f) => f.id === "institutionName")?.value, "Madras Institute of Technology");
  assert.strictEqual(fields.find((f) => f.id === "courseName")?.value, "B.Tech Computer Technology");
  assert.strictEqual(fields.find((f) => f.id === "previousPercentage")?.value, "91.5%");
});

test("5. Income maps correctly to formatted string", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  const incField = fields.find((f) => f.id === "annualFamilyIncome");
  assert.match(incField?.value || "", /2,?20,?000/);
});

test("6. Address details map correctly", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  assert.strictEqual(fields.find((f) => f.id === "state")?.value, "Tamil Nadu");
  assert.strictEqual(fields.find((f) => f.id === "district")?.value, "Chennai");
  assert.strictEqual(fields.find((f) => f.id === "pincode")?.value, "600044");
});

test("7. Selected scholarship maps correctly", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  const schField = fields.find((f) => f.id === "selectedScholarshipName");
  assert.strictEqual(schField?.value, "Post Matric Scholarship for OBC");
});

test("8. Missing profile field produces MISSING status and empty value", () => {
  const incProfile: StudentProfile = {
    ...mockProfile,
    personal: { ...mockProfile.personal, email: undefined },
  };
  const fields = mapStudentDataToApplicationFields(incProfile, [], mockScholarship);
  const emailField = fields.find((f) => f.id === "email");
  assert.strictEqual(emailField?.value, "");
  assert.strictEqual(emailField?.status, "MISSING");
});

test("9. No scholarship scenario sets selectedScholarshipName status to MISSING", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, []);
  const schField = fields.find((f) => f.id === "selectedScholarshipName");
  assert.strictEqual(schField?.value, "");
  assert.strictEqual(schField?.status, "MISSING");
});

test("10. Actual state values are used dynamically", () => {
  const customProf: StudentProfile = {
    ...mockProfile,
    personal: { ...mockProfile.personal, fullName: "Ramesh Kumar" },
  };
  const fields = mapStudentDataToApplicationFields(customProf, [], mockScholarship);
  assert.strictEqual(fields.find((f) => f.id === "applicantName")?.value, "Ramesh Kumar");
});

test("11. Application progress calculates completion percentage", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  const progress = calculateApplicationProgress(fields);
  assert.strictEqual(progress.percentage, 100);
  assert.strictEqual(progress.missingFields.length, 0);
});

test("12. Incomplete form does NOT show 100%", () => {
  const emptyProf: StudentProfile = { ...emptyStudentProfile };
  const fields = mapStudentDataToApplicationFields(emptyProf, []);
  const progress = calculateApplicationProgress(fields);
  assert.notStrictEqual(progress.percentage, 100);
  assert.ok(progress.missingFields.length > 0);
});

test("13. Complete form produces 100% completion", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  const progress = calculateApplicationProgress(fields);
  assert.strictEqual(progress.percentage, 100);
});

test("14. Bank account number is masked to XXXXXX1234", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  const bankField = fields.find((f) => f.id === "accountNumber");
  assert.strictEqual(bankField?.value, "XXXXXX0123");
});

test("15. Full Aadhaar is NEVER exposed in application fields", () => {
  const fields = mapStudentDataToApplicationFields(mockProfile, [], mockScholarship);
  const hasFullAadhaar = fields.some((f) => /\b\d{12}\b/.test(f.value));
  assert.strictEqual(hasFullAadhaar, false);
});
