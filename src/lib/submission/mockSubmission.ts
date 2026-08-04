export interface MockSubmissionData {
  referenceNumber: string;
  submittedAt: string;
  scholarshipId: string;
  scholarshipName: string;
}

export const SUBMISSION_STAGES = [
  { id: "stage-1", label: "Preparing Application Data", durationMs: 1000 },
  { id: "stage-2", label: "Validating Student Criteria & Eligibility", durationMs: 1000 },
  { id: "stage-3", label: "Packaging Verified Document Attachments", durationMs: 1000 },
  { id: "stage-4", label: "Securing Application Package", durationMs: 1000 },
  { id: "stage-5", label: "Completing Mock Submission", durationMs: 1000 },
];

export function generateMockReferenceNumber(): string {
  // Generates a human-readable mock reference number starting cleanly with DEMO-NSP-2026-
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `DEMO-NSP-2026-${randomDigits}`;
}
