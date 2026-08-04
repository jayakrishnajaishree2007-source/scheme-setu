// Session-only ephemeral in-memory registry for raw browser File objects & Object URLs

class FileRegistry {
  private files: Map<string, File> = new Map();
  private objectUrls: Map<string, string> = new Map();

  setFile(id: string, file: File): string {
    // Revoke existing object URL if present for this document ID
    this.revokeUrl(id);

    this.files.set(id, file);

    // Create fresh object URL
    let previewUrl = "";
    if (typeof window !== "undefined" && window.URL && window.URL.createObjectURL) {
      previewUrl = window.URL.createObjectURL(file);
      this.objectUrls.set(id, previewUrl);
    }

    return previewUrl;
  }

  getFile(id: string): File | undefined {
    return this.files.get(id);
  }

  getPreviewUrl(id: string): string | undefined {
    return this.objectUrls.get(id);
  }

  removeFile(id: string): void {
    this.revokeUrl(id);
    this.files.delete(id);
  }

  clearFiles(): void {
    for (const id of Array.from(this.objectUrls.keys())) {
      this.revokeUrl(id);
    }
    this.files.clear();
    this.objectUrls.clear();
  }

  private revokeUrl(id: string): void {
    const existingUrl = this.objectUrls.get(id);
    if (existingUrl && typeof window !== "undefined" && window.URL && window.URL.revokeObjectURL) {
      try {
        window.URL.revokeObjectURL(existingUrl);
      } catch {
        // Safe fallback
      }
      this.objectUrls.delete(id);
    }
  }
}

export const fileRegistry = new FileRegistry();
