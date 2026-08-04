import { ExtractedField } from "@/types";

export function extractMarksheetFields(rawText: string, docId: string): ExtractedField[] {
  const fields: ExtractedField[] = [];

  // Student Name (single line matching)
  const nameMatch = rawText.match(/(?:Name|Student Name|Candidate Name)[:\s]+([A-Za-z\s.]+?)(?=\r?\n|$)/i);
  if (nameMatch && nameMatch[1].trim().length >= 2) {
    fields.push({
      key: "fullName",
      label: "Student Name",
      value: nameMatch[1].trim(),
      confidence: 0.91,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  // Institution / Board Name
  const instMatch = rawText.match(/(?:Institution|College|University|Board)[:\s]+([A-Za-z0-9\s.,&'-]+?)(?=\r?\n|$)/i);
  if (instMatch && instMatch[1].trim().length >= 3) {
    fields.push({
      key: "institutionName",
      label: "Institution / Board",
      value: instMatch[1].trim(),
      confidence: 0.86,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  // Course / Examination
  const courseMatch = rawText.match(/(?:Course|Exam|Examination|Branch)[:\s]+([A-Za-z0-9\s.]+?)(?=\r?\n|$)/i);
  if (courseMatch && courseMatch[1].trim().length >= 2) {
    fields.push({
      key: "courseName",
      label: "Course Name",
      value: courseMatch[1].trim(),
      confidence: 0.89,
      verified: false,
      sourceDocumentId: docId,
    });
  }

  // Percentage
  const pctMatch = rawText.match(/(?:Percentage|Marks %|CGPA %|Total %)[:\s]+([\d.]+)\s*%?/i);
  if (pctMatch) {
    const num = parseFloat(pctMatch[1]);
    if (!isNaN(num) && num >= 0 && num <= 100) {
      fields.push({
        key: "previousPercentage",
        label: "Marks Percentage",
        value: `${num.toFixed(1)}%`,
        confidence: 0.96,
        verified: false,
        sourceDocumentId: docId,
      });
    }
  }

  return fields;
}
