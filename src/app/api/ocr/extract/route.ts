import { NextRequest, NextResponse } from "next/server";
import { validateDocumentFile } from "@/lib/documents/validation";
import { DocumentType } from "@/types";
import { ocrService } from "@/services/ocr/ocr.service";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const documentId = formData.get("documentId") as string | null;
    const documentType = formData.get("documentType") as DocumentType | null;

    if (!file || !documentId || !documentType) {
      return NextResponse.json(
        { error: "Missing required payload: file, documentId, or documentType" },
        { status: 400 }
      );
    }

    // Re-validate file payload on server-side
    const validation = validateDocumentFile(file, documentType);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error || "File validation failed on server." },
        { status: 400 }
      );
    }

    // Process extraction securely via server-side service boundary
    const result = await ocrService.extractDocument({
      documentId,
      documentType,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal server error during OCR extraction.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
