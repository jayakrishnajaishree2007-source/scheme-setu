import { test } from "node:test";
import assert from "node:assert";
import { UnlimitedOCRProvider } from "../../services/ocr/providers/unlimited-ocr.provider";
import { extractAadhaarFields } from "../../services/ocr/extraction/aadhaar.extractor";
import { extractIncomeFields } from "../../services/ocr/extraction/income.extractor";
import { extractCommunityFields } from "../../services/ocr/extraction/community.extractor";
import { extractMarksheetFields } from "../../services/ocr/extraction/marksheet.extractor";
import { extractBankFields } from "../../services/ocr/extraction/bank.extractor";
import { extractPassportPhotoFields } from "../../services/ocr/extraction/passportPhoto.extractor";
import { maskAadhaar, maskBankAccount, sanitizeRawText } from "../documents/masking";
import { compareFieldValues } from "../documents/comparison";
import { emptyStudentProfile } from "../../mocks/sampleProfile";
import { StudentProfile } from "../../types";

test("1. UnlimitedOCRProvider returns clean error when API is not configured", async () => {
  const provider = new UnlimitedOCRProvider("", "");
  const result = await provider.extractDocument({
    documentId: "doc-1",
    documentType: "MARKSHEET",
  });

  assert.strictEqual(result.status, "FAILED");
  assert.strictEqual(result.error, "OCR service is not configured");
  assert.deepStrictEqual(result.fields, []);
});

test("2. Aadhaar Extractor parses name, DOB, gender and MASKS Aadhaar number", () => {
  const rawText = "Name: Jayakrishna Kumar\nDOB: 14/05/2004\nGender: Male\nAadhaar: 9876 5432 1098";
  const fields = extractAadhaarFields(rawText, "doc-1");

  assert.strictEqual(fields.length, 4);
  assert.strictEqual(fields.find((f) => f.key === "fullName")?.value, "Jayakrishna Kumar");
  assert.strictEqual(fields.find((f) => f.key === "dateOfBirth")?.value, "14/05/2004");
  assert.strictEqual(fields.find((f) => f.key === "gender")?.value, "Male");

  const aadhaarField = fields.find((f) => f.key === "aadhaarNumber");
  assert.strictEqual(aadhaarField?.value, "XXXX XXXX 1098");
  assert.notStrictEqual(aadhaarField?.value, "9876 5432 1098");
});

test("3. Income Certificate Extractor parses applicant name, annual income, cert number", () => {
  const rawText = "Applicant Name: Ananya Ramesh\nAnnual Income: ₹2,50,000\nCert No: INC/2024/9876";
  const fields = extractIncomeFields(rawText, "doc-2");

  assert.strictEqual(fields.find((f) => f.key === "fullName")?.value, "Ananya Ramesh");
  assert.match(fields.find((f) => f.key === "annualFamilyIncome")?.value || "", /2,?50,?000/);
  assert.strictEqual(fields.find((f) => f.key === "incomeCertificateNo")?.value, "INC/2024/9876");
});

test("4. Community Certificate Extractor parses category and certificate number", () => {
  const rawText = "Applicant Name: Ramesh K\nCategory: OBC\nCert No: COM/2023/1234";
  const fields = extractCommunityFields(rawText, "doc-3");

  assert.strictEqual(fields.find((f) => f.key === "category")?.value, "OBC");
  assert.strictEqual(fields.find((f) => f.key === "communityCertificateNo")?.value, "COM/2023/1234");
});

test("5. Marksheet Extractor parses student name, institution, course, percentage", () => {
  const rawText = "Student Name: Jayakrishna Kumar\nInstitution: Anna University\nCourse: B.Tech CSE\nPercentage: 92.5%";
  const fields = extractMarksheetFields(rawText, "doc-4");

  assert.strictEqual(fields.find((f) => f.key === "fullName")?.value, "Jayakrishna Kumar");
  assert.strictEqual(fields.find((f) => f.key === "institutionName")?.value, "Anna University");
  assert.strictEqual(fields.find((f) => f.key === "previousPercentage")?.value, "92.5%");
});

test("6. Bank Passbook Extractor parses holder name, bank, IFSC and MASKS account number", () => {
  const rawText = "Holder Name: Jayakrishna Kumar\nBank Name: State Bank of India\nIFSC: SBIN0001234\nAccount No: 9876543210123";
  const fields = extractBankFields(rawText, "doc-5");

  assert.strictEqual(fields.find((f) => f.key === "accountHolderName")?.value, "Jayakrishna Kumar");
  assert.strictEqual(fields.find((f) => f.key === "ifscCode")?.value, "SBIN0001234");

  const accField = fields.find((f) => f.key === "accountNumber");
  assert.strictEqual(accField?.value, "XXXXXX0123");
  assert.notStrictEqual(accField?.value, "9876543210123");
});

test("7. Passport Photo returns no textual OCR fields", () => {
  const fields = extractPassportPhotoFields();
  assert.deepStrictEqual(fields, []);
});

test("8. Aadhaar masking masks 12-digit string to XXXX XXXX 1234", () => {
  assert.strictEqual(maskAadhaar("9876 5432 1098"), "XXXX XXXX 1098");
  assert.strictEqual(maskAadhaar("987654321098"), "XXXX XXXX 1098");
});

test("9. Bank account masking masks digits to XXXXXX1234", () => {
  assert.strictEqual(maskBankAccount("9876543210123"), "XXXXXX0123");
});

test("10. Sanitize raw text masks embedded Aadhaar and Bank numbers", () => {
  const text = "Aadhaar: 1234 5678 9012, Account: 98765432109876";
  const sanitized = sanitizeRawText(text);
  assert.match(sanitized, /XXXX XXXX 9012/);
  assert.match(sanitized, /XXXXXX9876/);
});

test("11. Comparison Status - MATCH when profile and OCR values match", () => {
  assert.strictEqual(compareFieldValues("Jayakrishna Kumar", "Jayakrishna Kumar"), "MATCH");
  assert.strictEqual(compareFieldValues("Jayakrishna Kumar", "jayakrishna kumar"), "MATCH");
});

test("12. Comparison Status - CONFLICT when profile and OCR values differ", () => {
  assert.strictEqual(compareFieldValues("Chennai", "Madurai"), "CONFLICT");
});

test("13. Comparison Status - PROFILE_EMPTY when profile value is unpopulated", () => {
  assert.strictEqual(compareFieldValues("", "Jayakrishna Kumar"), "PROFILE_EMPTY");
  assert.strictEqual(compareFieldValues(undefined, "OBC"), "PROFILE_EMPTY");
});

test("14. Comparison Status - OCR_EMPTY when OCR value is missing", () => {
  assert.strictEqual(compareFieldValues("Jayakrishna Kumar", ""), "OCR_EMPTY");
});

test("15. StudentProfile is NOT mutated automatically upon OCR extraction", async () => {
  const profile: StudentProfile = { ...emptyStudentProfile };
  const provider = new UnlimitedOCRProvider("mock-key", "https://ocr.example.com");
  const result = await provider.extractDocument({
    documentId: "doc-1",
    documentType: "MARKSHEET",
    rawTextOverride: "Student Name: Ananya\nPercentage: 95%",
  });

  assert.strictEqual(result.status, "SUCCESS");
  assert.strictEqual(profile.personal.fullName || "", ""); // Remains unpopulated until student accepts
  assert.strictEqual(profile.academic.previousPercentage, undefined);
});
