import { ExtractedField } from "@/types";

export function extractIncomeFields(rawText: string, docId: string): ExtractedField[] {
  const fields: ExtractedField[] = [];

  // Extract Applicant/Person Name (single line matching)
  const nameMatch = rawText.match(/(?:Name|Applicant Name|Student Name)[:\s]+([A-Za-z\s.]+?)(?=\r?\n|$)/i);
  if (nameMatch && nameMatch[1].trim().length >= 2) {
    fields.push({
      key: "fullName",
      label: "Applicant Name",
      value: nameMatch[1].trim(),
      confidence: 0.9,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  // Extract Annual Family Income
  const incomeMatch = rawText.match(/(?:Annual Income|Family Income|Income)[:\s]+(?:₹|Rs\.?|INR)?\s*([\d,.]+)/i);
  if (incomeMatch) {
    const rawVal = incomeMatch[1].replace(/,/g, "");
    const num = parseFloat(rawVal);
    if (!isNaN(num) && num > 0) {
      fields.push({
        key: "annualFamilyIncome",
        label: "Annual Family Income",
        value: `₹${num.toLocaleString()}`,
        confidence: 0.93,
        verified: false,
        sourceDocumentId: docId,
      });
    }
  }

  // Certificate Number
  const certMatch = rawText.match(/(?:Certificate No\.?|Cert No\.?)[:\s]+([A-Z0-9/-]+)/i);
  if (certMatch) {
    fields.push({
      key: "incomeCertificateNo",
      label: "Certificate Number",
      value: certMatch[1].trim(),
      confidence: 0.96,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  return fields;
}
