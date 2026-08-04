import { DocumentType, ExtractedField } from "./index";

export interface OCRExtractionRequest {
  documentId: string;
  documentType: DocumentType;
}

export interface OCRExtractionResult {
  documentId: string;
  documentType: DocumentType;
  fields: ExtractedField[];
  overallConfidence?: number;
  extractedAt: string;
  status: "SUCCESS" | "FAILED" | "PARTIAL";
  error?: string;
}

export interface OCRServiceBoundary {
  extractDocument(req: OCRExtractionRequest): Promise<OCRExtractionResult>;
}
