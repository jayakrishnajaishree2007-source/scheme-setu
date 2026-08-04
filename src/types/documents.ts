export type DocumentType =
  | "AADHAAR"
  | "INCOME_CERTIFICATE"
  | "COMMUNITY_CERTIFICATE"
  | "MARKSHEET"
  | "BANK_PASSBOOK"
  | "PASSPORT_PHOTO"
  | "OTHER";

export type DocumentStatus =
  | "NOT_UPLOADED"
  | "UPLOADING"
  | "UPLOADED"
  | "PROCESSING"
  | "NEEDS_REVIEW"
  | "VERIFIED"
  | "FAILED";

export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED" | "REQUIRES_MANUAL_REVIEW";

export interface ExtractedField {
  key: string;
  label: string;
  value: string;
  confidence?: number; // 0 to 1
  verified: boolean;
  sourceDocumentId: string;
}

export interface StudentDocument {
  id: string;
  type: DocumentType;
  fileName: string;
  mimeType: string;
  size: number; // in bytes
  status: DocumentStatus;
  uploadProgress?: number; // 0 to 100
  previewUrl?: string;
  verificationStatus: VerificationStatus;
  extractedFields: ExtractedField[];
  ocrConfidence?: number; // 0 to 100
  uploadedAt?: string; // ISO string
}
