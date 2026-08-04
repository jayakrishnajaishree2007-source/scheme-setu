import { ExtractedField } from "@/types";

export function extractPassportPhotoFields(): ExtractedField[] {
  // Passport photo does not perform textual OCR or facial/biometric recognition
  return [];
}
