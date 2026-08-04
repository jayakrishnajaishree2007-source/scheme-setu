import { test } from "node:test";
import assert from "node:assert";
import { emptyStudentProfile } from "../../mocks/sampleProfile";
import {
  findNextMissingField,
  getInitialTurn,
  processUserTurn,
} from "./profileEngine";
import { StudentProfile } from "../../types";

test("1. First missing field selected correctly for empty profile", () => {
  const nextField = findNextMissingField(emptyStudentProfile);
  assert.strictEqual(nextField, "fullName");
});

test("2. Existing populated field skipped correctly", () => {
  const profileWithFullName: StudentProfile = {
    ...emptyStudentProfile,
    personal: { ...emptyStudentProfile.personal, fullName: "Ananya Ramesh" },
  };
  const nextField = findNextMissingField(profileWithFullName);
  assert.strictEqual(nextField, "dateOfBirth");
});

test("3. Valid full name accepted", () => {
  const result = processUserTurn("Ananya Ramesh", "fullName", emptyStudentProfile);
  assert.strictEqual(result.accepted, true);
  assert.strictEqual(result.profileUpdate?.personal?.fullName, "Ananya Ramesh");
  assert.strictEqual(result.activeField, "dateOfBirth");
});

test("4. Empty or short full name rejected", () => {
  const result = processUserTurn(" A ", "fullName", emptyStudentProfile);
  assert.strictEqual(result.accepted, false);
  assert.strictEqual(result.activeField, "fullName");
  assert.match(result.assistantMessage, /academic records/i);
});

test("5. Valid DOB normalized to YYYY-MM-DD", () => {
  const result = processUserTurn("14/05/2004", "dateOfBirth", emptyStudentProfile);
  assert.strictEqual(result.accepted, true);
  assert.strictEqual(result.profileUpdate?.personal?.dateOfBirth, "2004-05-14");
});

test("6. Future DOB rejected", () => {
  const futureYear = new Date().getFullYear() + 2;
  const result = processUserTurn(`01/01/${futureYear}`, "dateOfBirth", emptyStudentProfile);
  assert.strictEqual(result.accepted, false);
  assert.strictEqual(result.activeField, "dateOfBirth");
  assert.match(result.assistantMessage, /future/i);
});

test("7. Valid Indian mobile accepted and formatted", () => {
  const result = processUserTurn("9876543210", "mobile", emptyStudentProfile);
  assert.strictEqual(result.accepted, true);
  assert.strictEqual(result.profileUpdate?.personal?.mobile, "+91 9876543210");
});

test("8. Invalid mobile number rejected", () => {
  const result = processUserTurn("12345", "mobile", emptyStudentProfile);
  assert.strictEqual(result.accepted, false);
  assert.strictEqual(result.activeField, "mobile");
});

test("9. Email normalized to lowercase and trimmed", () => {
  const result = processUserTurn(" Student@Example.COM ", "email", emptyStudentProfile);
  assert.strictEqual(result.accepted, true);
  assert.strictEqual(result.profileUpdate?.personal?.email, "student@example.com");
});

test("10. Invalid email structure rejected", () => {
  const result = processUserTurn("not-an-email", "email", emptyStudentProfile);
  assert.strictEqual(result.accepted, false);
  assert.strictEqual(result.activeField, "email");
});

test("11. Valid 6-digit pincode accepted", () => {
  const result = processUserTurn("600045", "pincode", emptyStudentProfile);
  assert.strictEqual(result.accepted, true);
  assert.strictEqual(result.profileUpdate?.address?.pincode, "600045");
});

test("12. Invalid pincode rejected", () => {
  const result = processUserTurn("abc12", "pincode", emptyStudentProfile);
  assert.strictEqual(result.accepted, false);
  assert.strictEqual(result.activeField, "pincode");
  assert.match(result.assistantMessage, /PIN code/i);
});

test("13. Percentage 0-100 accepted", () => {
  const result = processUserTurn("85.5%", "previousPercentage", emptyStudentProfile);
  assert.strictEqual(result.accepted, true);
  assert.strictEqual(result.profileUpdate?.academic?.previousPercentage, 85.5);
});

test("14. Percentage > 100 rejected", () => {
  const result = processUserTurn("105%", "previousPercentage", emptyStudentProfile);
  assert.strictEqual(result.accepted, false);
  assert.strictEqual(result.activeField, "previousPercentage");
});

test("15. Family income formatted input (₹2,50,000) normalized to number", () => {
  const result = processUserTurn("₹2,50,000", "annualFamilyIncome", emptyStudentProfile);
  assert.strictEqual(result.accepted, true);
  assert.strictEqual(result.profileUpdate?.income?.annualFamilyIncome, 250000);
});

test("16. Negative family income rejected", () => {
  const result = processUserTurn("-5000", "annualFamilyIncome", emptyStudentProfile);
  assert.strictEqual(result.accepted, false);
  assert.strictEqual(result.activeField, "annualFamilyIncome");
});

test("17. Invalid response does not advance activeField", () => {
  const result = processUserTurn("invalid", "pincode", emptyStudentProfile);
  assert.strictEqual(result.accepted, false);
  assert.strictEqual(result.activeField, "pincode");
});

test("18. Valid response advances activeField to next missing field", () => {
  const partialProfile: StudentProfile = {
    ...emptyStudentProfile,
    personal: {
      fullName: "Ananya Ramesh",
      dateOfBirth: "2004-05-14",
      gender: "FEMALE",
      mobile: "+91 9876543210",
      email: "ananya@example.com",
    },
  };
  const result = processUserTurn("Tamil Nadu", "state", partialProfile);
  assert.strictEqual(result.accepted, true);
  assert.strictEqual(result.activeField, "district");
});

test("19. Completing all required fields produces profileComplete=true", () => {
  const completedProfile: StudentProfile = {
    personal: {
      fullName: "Ananya Ramesh",
      dateOfBirth: "2004-05-14",
      gender: "FEMALE",
      mobile: "+91 9876543210",
      email: "ananya@example.com",
      category: "OBC",
      disabilityStatus: "NONE",
    },
    academic: {
      currentEducationLevel: "Undergraduate",
      institutionName: "MIT Chennai",
      courseName: "B.Tech CSE",
      yearOfStudy: 2,
      previousPercentage: 92.5,
    },
    income: {
      annualFamilyIncome: 180000,
    },
    address: {
      state: "Tamil Nadu",
      district: "Chengalpattu",
      pincode: "600045",
    },
    family: {},
    bank: {},
    preferences: { preferredLanguage: "en", voiceEnabled: true },
  };

  const initialTurn = getInitialTurn(completedProfile);
  assert.strictEqual(initialTurn.profileComplete, true);
  assert.strictEqual(initialTurn.nextAction, "GO_TO_DOCUMENTS");
});

test("20. Completed profile processUserTurn returns GO_TO_DOCUMENTS", () => {
  const almostCompleteProfile: StudentProfile = {
    personal: {
      fullName: "Ananya Ramesh",
      dateOfBirth: "2004-05-14",
      gender: "FEMALE",
      mobile: "+91 9876543210",
      email: "ananya@example.com",
      category: "OBC",
      disabilityStatus: "NONE",
    },
    academic: {
      currentEducationLevel: "Undergraduate",
      institutionName: "MIT Chennai",
      courseName: "B.Tech CSE",
      yearOfStudy: 2,
      previousPercentage: 92.5,
    },
    income: {},
    address: {
      state: "Tamil Nadu",
      district: "Chengalpattu",
      pincode: "600045",
    },
    family: {},
    bank: {},
    preferences: { preferredLanguage: "en", voiceEnabled: true },
  };

  const result = processUserTurn("180000", "annualFamilyIncome", almostCompleteProfile);
  assert.strictEqual(result.accepted, true);
  assert.strictEqual(result.profileComplete, true);
  assert.strictEqual(result.nextAction, "GO_TO_DOCUMENTS");
});
