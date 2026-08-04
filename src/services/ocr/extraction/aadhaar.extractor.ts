import { ExtractedField } from "@/types";
import { maskAadhaar } from "@/lib/documents/masking";

export function extractAadhaarFields(rawText: string, docId: string): ExtractedField[] {
  const fields: ExtractedField[] = [];

  // Extract Name (single line matching)
  const nameMatch = rawText.match(/(?:Name|Full Name|Student Name)[:\s]+([A-Za-z\s.]+?)(?=\r?\n|$)/i);
  if (nameMatch && nameMatch[1].trim().length >= 2) {
    fields.push({
      key: "fullName",
      label: "Full Name",
      value: nameMatch[1].trim(),
      confidence: 0.92,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  // Extract DOB
  const dobMatch = rawText.match(/(?:DOB|Date of Birth|Year of Birth)[:\s]+(\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4})/i);
  if (dobMatch) {
    fields.push({
      key: "dateOfBirth",
      label: "Date of Birth",
      value: dobMatch[1].trim(),
      confidence: 0.95,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  // Extract Gender
  const genderMatch = rawText.match(/(?:Gender|Sex)[:\s]+(Male|Female|Other)/i);
  if (genderMatch) {
    const val = genderMatch[1].toUpperCase();
    fields.push({
      key: "gender",
      label: "Gender",
      value: val === "MALE" ? "Male" : val === "FEMALE" ? "Female" : "Other",
      confidence: 0.98,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  // Extract Aadhaar Number & IMMEDIATELY MASK IT!
  const aadhaarMatch = rawText.match(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/);
  if (aadhaarMatch) {
    fields.push({
      key: "aadhaarNumber",
      label: "Aadhaar Number (Masked)",
      value: maskAadhaar(aadhaarMatch[0]),
      confidence: 0.99,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  return fields;
}
