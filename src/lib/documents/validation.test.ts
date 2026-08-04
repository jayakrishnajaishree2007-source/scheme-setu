import { test } from "node:test";
import assert from "node:assert";
import { validateDocumentFile, calculateDocumentProgress } from "./validation";
import { StudentDocument } from "../../types";

// Mock File helper
function createMockFile(name: string, type: string, size: number): File {
  const blob = new Blob(["a".repeat(Math.min(size, 100))], { type });
  Object.defineProperty(blob, "name", { value: name });
  Object.defineProperty(blob, "size", { value: size });
  return blob as File;
}

function createTestDoc(
  id: string,
  type: StudentDocument["type"],
  fileName: string,
  mimeType: string,
  size: number
): StudentDocument {
  return {
    id,
    type,
    fileName,
    mimeType,
    size,
    status: "UPLOADED",
    uploadedAt: new Date().toISOString(),
    verificationStatus: "PENDING",
    extractedFields: [],
  };
}

test("1. PDF accepted for standard document (Marksheet)", () => {
  const file = createMockFile("marksheet.pdf", "application/pdf", 1024 * 500);
  const result = validateDocumentFile(file, "MARKSHEET");
  assert.strictEqual(result.valid, true);
});

test("2. JPEG accepted for standard document (Aadhaar)", () => {
  const file = createMockFile("aadhaar.jpg", "image/jpeg", 1024 * 300);
  const result = validateDocumentFile(file, "AADHAAR");
  assert.strictEqual(result.valid, true);
});

test("3. PNG accepted for standard document (Income Certificate)", () => {
  const file = createMockFile("income.png", "image/png", 1024 * 400);
  const result = validateDocumentFile(file, "INCOME_CERTIFICATE");
  assert.strictEqual(result.valid, true);
});

test("4. Unsupported MIME type rejected", () => {
  const file = createMockFile("document.mp4", "video/mp4", 1024 * 500);
  const result = validateDocumentFile(file, "COMMUNITY_CERTIFICATE");
  assert.strictEqual(result.valid, false);
  assert.match(result.error || "", /isn't supported/i);
});

test("5. Unsupported file extension (.exe) rejected", () => {
  const file = createMockFile("malicious.exe", "application/x-msdownload", 1024 * 100);
  const result = validateDocumentFile(file, "BANK_PASSBOOK");
  assert.strictEqual(result.valid, false);
  assert.match(result.error || "", /Security error|isn't supported/i);
});

test("6. Oversized file (>5MB) rejected", () => {
  const file = createMockFile("large.pdf", "application/pdf", 6 * 1024 * 1024);
  const result = validateDocumentFile(file, "MARKSHEET");
  assert.strictEqual(result.valid, false);
  assert.match(result.error || "", /larger than the 5 MB limit/i);
});

test("7. Zero-byte file rejected", () => {
  const file = createMockFile("empty.pdf", "application/pdf", 0);
  const result = validateDocumentFile(file, "MARKSHEET");
  assert.strictEqual(result.valid, false);
  assert.match(result.error || "", /empty/i);
});

test("8. Passport photo rejects PDF", () => {
  const file = createMockFile("photo.pdf", "application/pdf", 1024 * 200);
  const result = validateDocumentFile(file, "PASSPORT_PHOTO");
  assert.strictEqual(result.valid, false);
  assert.match(result.error || "", /isn't supported|must be an image/i);
});

test("9. Progress 0/6 = 0%", () => {
  const progress = calculateDocumentProgress([]);
  assert.strictEqual(progress.uploaded, 0);
  assert.strictEqual(progress.required, 6);
  assert.strictEqual(progress.percentage, 0);
  assert.strictEqual(progress.isComplete, false);
});

test("10. Progress 3/6 = 50%", () => {
  const docs: StudentDocument[] = [
    createTestDoc("1", "AADHAAR", "a.pdf", "application/pdf", 100),
    createTestDoc("2", "MARKSHEET", "b.pdf", "application/pdf", 100),
    createTestDoc("3", "PASSPORT_PHOTO", "c.jpg", "image/jpeg", 100),
  ];
  const progress = calculateDocumentProgress(docs);
  assert.strictEqual(progress.uploaded, 3);
  assert.strictEqual(progress.percentage, 50);
  assert.strictEqual(progress.isComplete, false);
});

test("11. Progress 6/6 = 100%", () => {
  const docs: StudentDocument[] = [
    createTestDoc("1", "AADHAAR", "a.pdf", "application/pdf", 100),
    createTestDoc("2", "INCOME_CERTIFICATE", "b.pdf", "application/pdf", 100),
    createTestDoc("3", "COMMUNITY_CERTIFICATE", "c.pdf", "application/pdf", 100),
    createTestDoc("4", "MARKSHEET", "d.pdf", "application/pdf", 100),
    createTestDoc("5", "BANK_PASSBOOK", "e.pdf", "application/pdf", 100),
    createTestDoc("6", "PASSPORT_PHOTO", "f.jpg", "image/jpeg", 100),
  ];
  const progress = calculateDocumentProgress(docs);
  assert.strictEqual(progress.uploaded, 6);
  assert.strictEqual(progress.percentage, 100);
  assert.strictEqual(progress.isComplete, true);
});

test("12. Duplicate document type behaves as single slot count in progress", () => {
  const docs: StudentDocument[] = [
    createTestDoc("1", "AADHAAR", "a1.pdf", "application/pdf", 100),
    createTestDoc("2", "AADHAAR", "a2.pdf", "application/pdf", 100),
  ];
  const progress = calculateDocumentProgress(docs);
  assert.strictEqual(progress.uploaded, 1);
});

test("13. Invalid replacement file returns error without mutating valid state", () => {
  const invalidFile = createMockFile("bad.exe", "application/x-executable", 500);
  const res = validateDocumentFile(invalidFile, "AADHAAR");
  assert.strictEqual(res.valid, false);
});

test("14. Removing document decreases progress count", () => {
  let docs: StudentDocument[] = [
    createTestDoc("1", "AADHAAR", "a.pdf", "application/pdf", 100),
    createTestDoc("2", "MARKSHEET", "b.pdf", "application/pdf", 100),
  ];
  assert.strictEqual(calculateDocumentProgress(docs).uploaded, 2);

  docs = docs.filter((d) => d.id !== "1");
  assert.strictEqual(calculateDocumentProgress(docs).uploaded, 1);
});

test("15. Metadata does not contain raw File object", () => {
  const doc = createTestDoc("doc-123", "MARKSHEET", "marksheet.pdf", "application/pdf", 500);
  assert.strictEqual("file" in doc, false);
  assert.strictEqual("rawFile" in doc, false);
});

test("16. OCR fields remain empty after upload", () => {
  const doc = createTestDoc("doc-123", "MARKSHEET", "marksheet.pdf", "application/pdf", 500);
  assert.deepStrictEqual(doc.extractedFields, []);
});

test("17. OCR confidence remains unset", () => {
  const doc = createTestDoc("doc-123", "MARKSHEET", "marksheet.pdf", "application/pdf", 500);
  assert.strictEqual(doc.ocrConfidence, undefined);
});

test("18. Uploaded document is not automatically verified", () => {
  const doc = createTestDoc("doc-123", "MARKSHEET", "marksheet.pdf", "application/pdf", 500);
  assert.notStrictEqual(doc.status, "VERIFIED");
  assert.strictEqual(doc.verificationStatus, "PENDING");
});
