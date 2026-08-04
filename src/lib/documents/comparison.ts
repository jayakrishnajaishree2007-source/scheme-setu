import { StudentProfile, ExtractedField } from "@/types";

export type ComparisonStatus = "MATCH" | "CONFLICT" | "PROFILE_EMPTY" | "OCR_EMPTY";

export interface FieldComparisonResult {
  extractedField: ExtractedField;
  profileValue: string | undefined;
  status: ComparisonStatus;
  label: string;
}

export function normalizeComparableString(val: unknown): string {
  if (val === undefined || val === null) return "";
  return String(val)
    .trim()
    .toLowerCase()
    .replace(/[₹,%\s+]/g, ""); // strip formatting currency/symbols/spaces
}

export function compareFieldValues(
  profileVal: unknown,
  ocrVal: string | undefined
): ComparisonStatus {
  const normOcr = normalizeComparableString(ocrVal);
  const normProf = normalizeComparableString(profileVal);

  if (!normOcr) return "OCR_EMPTY";
  if (!normProf) return "PROFILE_EMPTY";

  if (normProf === normOcr) return "MATCH";

  // Special match for partial names (e.g. "Jay Kumar" vs "Jayakrishna Kumar")
  if (normProf.includes(normOcr) || normOcr.includes(normProf)) {
    return "MATCH";
  }

  return "CONFLICT";
}

// Maps ExtractedField key to canonical StudentProfile section value
export function getProfileValueForExtractedKey(
  key: string,
  profile: StudentProfile
): string | undefined {
  switch (key) {
    case "fullName":
    case "accountHolderName":
    case "applicantName":
    case "studentName":
      return profile.personal.fullName;
    case "dateOfBirth":
      return profile.personal.dateOfBirth;
    case "gender":
      return profile.personal.gender;
    case "category":
      return profile.personal.category;
    case "institutionName":
      return profile.academic.institutionName;
    case "courseName":
      return profile.academic.courseName;
    case "previousPercentage":
      return profile.academic.previousPercentage !== undefined
        ? `${profile.academic.previousPercentage}%`
        : undefined;
    case "annualFamilyIncome":
      return profile.income.annualFamilyIncome !== undefined
        ? `₹${profile.income.annualFamilyIncome.toLocaleString()}`
        : undefined;
    case "state":
      return profile.address.state;
    case "district":
      return profile.address.district;
    case "pincode":
      return profile.address.pincode;
    default:
      return undefined;
  }
}
