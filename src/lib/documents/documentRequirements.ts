import { DocumentType } from "@/types";

export interface DocumentRequirement {
  type: DocumentType;
  label: string;
  description: string;
  required: boolean;
  acceptedMimeTypes: string[];
  acceptedExtensions: string[];
  maxSizeMB: number;
}

export const MAX_FILE_SIZE_MB = 5;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const STANDARD_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png"];
export const STANDARD_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png"];

export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png"];
export const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png"];

export const DOCUMENT_REQUIREMENTS: DocumentRequirement[] = [
  {
    type: "AADHAAR",
    label: "Aadhaar Card",
    description: "Government issued identity & address verification document.",
    required: true,
    acceptedMimeTypes: STANDARD_MIME_TYPES,
    acceptedExtensions: STANDARD_EXTENSIONS,
    maxSizeMB: MAX_FILE_SIZE_MB,
  },
  {
    type: "INCOME_CERTIFICATE",
    label: "Income Certificate",
    description: "Official revenue department certificate verifying annual family income.",
    required: true,
    acceptedMimeTypes: STANDARD_MIME_TYPES,
    acceptedExtensions: STANDARD_EXTENSIONS,
    maxSizeMB: MAX_FILE_SIZE_MB,
  },
  {
    type: "COMMUNITY_CERTIFICATE",
    label: "Community / Caste Certificate",
    description: "Government issued community certificate (OBC/SC/ST/EWS).",
    required: true,
    acceptedMimeTypes: STANDARD_MIME_TYPES,
    acceptedExtensions: STANDARD_EXTENSIONS,
    maxSizeMB: MAX_FILE_SIZE_MB,
  },
  {
    type: "MARKSHEET",
    label: "Academic Marksheet / Transcript",
    description: "Mark statement from previous qualifying examination (10th/12th/Semester).",
    required: true,
    acceptedMimeTypes: STANDARD_MIME_TYPES,
    acceptedExtensions: STANDARD_EXTENSIONS,
    maxSizeMB: MAX_FILE_SIZE_MB,
  },
  {
    type: "BANK_PASSBOOK",
    label: "Bank Passbook / Cancelled Cheque",
    description: "Front page of bank passbook or cancelled cheque displaying account details.",
    required: true,
    acceptedMimeTypes: STANDARD_MIME_TYPES,
    acceptedExtensions: STANDARD_EXTENSIONS,
    maxSizeMB: MAX_FILE_SIZE_MB,
  },
  {
    type: "PASSPORT_PHOTO",
    label: "Passport Size Photograph",
    description: "Recent passport size photo of the student with white background.",
    required: true,
    acceptedMimeTypes: IMAGE_MIME_TYPES,
    acceptedExtensions: IMAGE_EXTENSIONS,
    maxSizeMB: MAX_FILE_SIZE_MB,
  },
];

export function getDocumentRequirement(type: DocumentType): DocumentRequirement {
  const req = DOCUMENT_REQUIREMENTS.find((r) => r.type === type);
  if (!req) {
    return {
      type,
      label: type.replace(/_/g, " "),
      description: "Additional document requirement.",
      required: false,
      acceptedMimeTypes: STANDARD_MIME_TYPES,
      acceptedExtensions: STANDARD_EXTENSIONS,
      maxSizeMB: MAX_FILE_SIZE_MB,
    };
  }
  return req;
}
