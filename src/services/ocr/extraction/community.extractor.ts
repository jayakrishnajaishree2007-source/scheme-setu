import { ExtractedField } from "@/types";

export function extractCommunityFields(rawText: string, docId: string): ExtractedField[] {
  const fields: ExtractedField[] = [];

  // Extract Name
  const nameMatch = rawText.match(/(?:Name|Applicant Name|Student Name)[:\s]+([A-Za-z\s.]+)/i);
  if (nameMatch && nameMatch[1].trim().length >= 2) {
    fields.push({
      key: "fullName",
      label: "Applicant Name",
      value: nameMatch[1].trim(),
      confidence: 0.88,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  // Extract Community/Category (General, OBC, SC, ST, EWS, Minority)
  const categoryMatch = rawText.match(/(?:Category|Community|Caste)[:\s]+(General|OBC|SC|ST|EWS|Minority)/i);
  if (categoryMatch) {
    fields.push({
      key: "category",
      label: "Social Category",
      value: categoryMatch[1].toUpperCase(),
      confidence: 0.94,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  // Certificate Number
  const certMatch = rawText.match(/(?:Certificate No\.?|Cert No\.?)[:\s]+([A-Z0-9/-]+)/i);
  if (certMatch) {
    fields.push({
      key: "communityCertificateNo",
      label: "Community Certificate Number",
      value: certMatch[1].trim(),
      confidence: 0.95,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  return fields;
}
