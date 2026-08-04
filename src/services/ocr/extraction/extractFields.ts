import { DocumentType, ExtractedField } from "@/types";
import { extractAadhaarFields } from "./aadhaar.extractor";
import { extractIncomeFields } from "./income.extractor";
import { extractCommunityFields } from "./community.extractor";
import { extractMarksheetFields } from "./marksheet.extractor";
import { extractBankFields } from "./bank.extractor";
import { extractPassportPhotoFields } from "./passportPhoto.extractor";

export function extractDocumentFields(
  docType: DocumentType,
  rawText: string,
  docId: string
): ExtractedField[] {
  switch (docType) {
    case "AADHAAR":
      return extractAadhaarFields(rawText, docId);
    case "INCOME_CERTIFICATE":
      return extractIncomeFields(rawText, docId);
    case "COMMUNITY_CERTIFICATE":
      return extractCommunityFields(rawText, docId);
    case "MARKSHEET":
      return extractMarksheetFields(rawText, docId);
    case "BANK_PASSBOOK":
      return extractBankFields(rawText, docId);
    case "PASSPORT_PHOTO":
      return extractPassportPhotoFields();
    default:
      return [];
  }
}
