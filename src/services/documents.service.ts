import { StudentDocument, DocumentType } from "@/types";
import { validateDocumentFile, FileValidationResult } from "@/lib/documents/validation";
import { fileRegistry } from "@/lib/documents/fileRegistry";

export interface DocumentUploadResult {
  success: boolean;
  document?: StudentDocument;
  validationError?: string;
}

export interface DocumentsService {
  uploadDocument(
    file: File,
    docType: DocumentType,
    existingDocId?: string
  ): Promise<DocumentUploadResult>;
  removeDocument(docId: string): Promise<void>;
  getFile(docId: string): File | undefined;
}

export class LocalDocumentsService implements DocumentsService {
  async uploadDocument(
    file: File,
    docType: DocumentType,
    existingDocId?: string
  ): Promise<DocumentUploadResult> {
    const validation: FileValidationResult = validateDocumentFile(file, docType);

    if (!validation.valid) {
      return {
        success: false,
        validationError: validation.error || "File validation failed.",
      };
    }

    const docId =
      existingDocId ||
      (typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `doc-${Date.now()}`);

    // Register raw browser File object & generate Object URL in ephemeral registry
    const previewUrl = fileRegistry.setFile(docId, file);

    const doc: StudentDocument = {
      id: docId,
      type: docType,
      fileName: file.name,
      mimeType: validation.normalizedMimeType || file.type || "application/octet-stream",
      size: file.size,
      status: "UPLOADED",
      uploadedAt: new Date().toISOString(),
      previewUrl,
      extractedFields: [],
      ocrConfidence: undefined,
      verificationStatus: "PENDING",
    };

    return {
      success: true,
      document: doc,
    };
  }

  async removeDocument(docId: string): Promise<void> {
    fileRegistry.removeFile(docId);
  }

  getFile(docId: string): File | undefined {
    return fileRegistry.getFile(docId);
  }
}

export const documentsService: DocumentsService = new LocalDocumentsService();
