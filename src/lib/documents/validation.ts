import { StudentDocument, DocumentType } from "@/types";
import {
  getDocumentRequirement,
  MAX_FILE_SIZE_BYTES,
  DOCUMENT_REQUIREMENTS,
} from "./documentRequirements";

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  normalizedMimeType?: string;
}

export interface DocumentProgressInfo {
  uploaded: number;
  required: number;
  percentage: number;
  isComplete: boolean;
}

export function validateDocumentFile(
  file: File | undefined | null,
  docType: DocumentType
): FileValidationResult {
  if (!file) {
    return { valid: false, error: "No file selected. Please choose a document file." };
  }

  // Zero-byte check
  if (file.size === 0) {
    return { valid: false, error: "The selected file is empty (0 bytes). Choose another file." };
  }

  // Size limit check (5 MB)
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `This file is larger than the 5 MB limit. Please upload a smaller file.`,
    };
  }

  const req = getDocumentRequirement(docType);
  const fileNameLower = file.name.toLowerCase();

  // Extension extraction
  const extMatch = fileNameLower.match(/\.[a-z0-9]+$/);
  const ext = extMatch ? extMatch[0] : "";

  // Check extension support
  const extensionAllowed = req.acceptedExtensions.includes(ext);

  // Check MIME support
  const mimeAllowed = req.acceptedMimeTypes.includes(file.type);

  if (!extensionAllowed && !mimeAllowed) {
    return {
      valid: false,
      error: `This file type isn't supported for ${req.label}. Upload a ${req.acceptedExtensions.join(", ").toUpperCase()} file.`,
    };
  }

  // Passport Photo specific restriction (no PDF allowed)
  if (docType === "PASSPORT_PHOTO" && (ext === ".pdf" || file.type === "application/pdf")) {
    return {
      valid: false,
      error: "Passport Size Photograph must be an image file (JPG or PNG), not a PDF.",
    };
  }

  // Executable script extension guard (.exe, .bat, .sh, .html, .js, .vbs, .cmd)
  const forbiddenExtensions = [".exe", ".bat", ".sh", ".html", ".htm", ".js", ".vbs", ".cmd", ".ps1", ".php"];
  if (forbiddenExtensions.includes(ext)) {
    return {
      valid: false,
      error: "Security error: Executable or script files are not allowed.",
    };
  }

  let normalizedMimeType = file.type;
  if (!normalizedMimeType || normalizedMimeType === "application/octet-stream") {
    if (ext === ".pdf") normalizedMimeType = "application/pdf";
    else if (ext === ".jpg" || ext === ".jpeg") normalizedMimeType = "image/jpeg";
    else if (ext === ".png") normalizedMimeType = "image/png";
  }

  return {
    valid: true,
    normalizedMimeType,
  };
}

export function calculateDocumentProgress(documents: StudentDocument[]): DocumentProgressInfo {
  const requiredTypes = DOCUMENT_REQUIREMENTS.filter((r) => r.required).map((r) => r.type);
  const requiredCount = requiredTypes.length;

  const uploadedTypes = new Set(
    documents
      .filter((d) => (d.status === "UPLOADED" || d.status === "VERIFIED") && requiredTypes.includes(d.type))
      .map((d) => d.type)
  );

  const uploadedCount = uploadedTypes.size;
  const percentage = Math.min(100, Math.round((uploadedCount / requiredCount) * 100));

  return {
    uploaded: uploadedCount,
    required: requiredCount,
    percentage,
    isComplete: uploadedCount >= requiredCount,
  };
}
