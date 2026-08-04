import { ExtractedField } from "@/types";
import { maskBankAccount } from "@/lib/documents/masking";

export function extractBankFields(rawText: string, docId: string): ExtractedField[] {
  const fields: ExtractedField[] = [];

  // Account Holder Name (single line matching)
  const nameMatch = rawText.match(/(?:Account Holder|Holder Name|Name)[:\s]+([A-Za-z\s.]+?)(?=\r?\n|$)/i);
  if (nameMatch && nameMatch[1].trim().length >= 2) {
    fields.push({
      key: "accountHolderName",
      label: "Account Holder Name",
      value: nameMatch[1].trim(),
      confidence: 0.89,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  // Bank Name
  const bankMatch = rawText.match(/(?:Bank Name|Bank)[:\s]+([A-Za-z\s&.]+?)(?=\r?\n|$)/i);
  if (bankMatch && bankMatch[1].trim().length >= 3) {
    fields.push({
      key: "bankName",
      label: "Bank Name",
      value: bankMatch[1].trim(),
      confidence: 0.92,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  // IFSC Code
  const ifscMatch = rawText.match(/\b[A-Z]{4}0[A-Z0-9]{6}\b/);
  if (ifscMatch) {
    fields.push({
      key: "ifscCode",
      label: "IFSC Code",
      value: ifscMatch[0],
      confidence: 0.98,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  // Bank Account Number & IMMEDIATELY MASK IT!
  const accountMatch = rawText.match(/(?:Account No\.?|A\/C No\.?)[:\s]+(\d{9,18})/i);
  if (accountMatch) {
    fields.push({
      key: "accountNumber",
      label: "Account Number (Masked)",
      value: maskBankAccount(accountMatch[1]),
      confidence: 0.95,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  return fields;
}
