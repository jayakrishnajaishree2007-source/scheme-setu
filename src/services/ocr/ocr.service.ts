import { OCRExtractionRequest, OCRExtractionResult, OCRServiceBoundary } from "@/types/ocr";
import { UnlimitedOCRProvider } from "./providers/unlimited-ocr.provider";

export class OCRService implements OCRServiceBoundary {
  private provider: OCRServiceBoundary;

  constructor(provider?: OCRServiceBoundary) {
    this.provider = provider || new UnlimitedOCRProvider();
  }

  async extractDocument(req: OCRExtractionRequest & { rawTextOverride?: string }): Promise<OCRExtractionResult> {
    return this.provider.extractDocument(req);
  }
}

export const ocrService = new OCRService();
