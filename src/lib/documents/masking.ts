// PII Masking Utilities for Sensitive Student Data (Aadhaar & Bank Account Numbers)

export function maskAadhaar(input: string): string {
  if (!input) return "";
  const digits = input.replace(/\D/g, "");

  if (digits.length >= 4) {
    const lastFour = digits.slice(-4);
    return `XXXX XXXX ${lastFour}`;
  }
  return "XXXX XXXX XXXX";
}

export function maskBankAccount(input: string): string {
  if (!input) return "";
  const digits = input.replace(/\D/g, "");

  if (digits.length >= 4) {
    const lastFour = digits.slice(-4);
    return `XXXXXX${lastFour}`;
  }
  return "XXXXXX";
}

export function sanitizeRawText(rawText: string): string {
  if (!rawText) return "";

  // Mask 12-digit Aadhaar sequences
  let sanitized = rawText.replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, (match) => maskAadhaar(match));

  // Mask 9-18 digit bank account sequences
  sanitized = sanitized.replace(/\b\d{9,18}\b/g, (match) => maskBankAccount(match));

  return sanitized;
}
