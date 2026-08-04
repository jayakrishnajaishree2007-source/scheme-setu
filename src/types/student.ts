export type Gender = "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";

export type StudentCategory = "GENERAL" | "OBC" | "SC" | "ST" | "EWS" | "MINORITY";

export type DisabilityStatus = "NONE" | "LOCOMOTOR" | "VISUAL" | "HEARING" | "OTHER";

export interface PersonalDetails {
  fullName?: string;
  dateOfBirth?: string; // YYYY-MM-DD
  gender?: Gender;
  mobile?: string;
  email?: string;
  aadhaarLast4?: string; // Masked 4 digits only
  category?: StudentCategory;
  disabilityStatus?: DisabilityStatus;
}

export interface AcademicDetails {
  currentEducationLevel?: string; // e.g. Higher Secondary, Undergraduate, Post Graduate
  institutionName?: string;
  institutionType?: "GOVERNMENT" | "PRIVATE" | "AIDED";
  courseName?: string;
  yearOfStudy?: number;
  previousQualification?: string;
  previousPercentage?: number;
  boardOrUniversity?: string;
  admissionYear?: number;
}

export interface FamilyDetails {
  fatherName?: string;
  motherName?: string;
  guardianName?: string;
  familySize?: number;
}

export interface IncomeDetails {
  annualFamilyIncome?: number; // In INR
  incomeSource?: string;
  incomeCertificateNumber?: string;
  incomeCertificateIssuedDate?: string; // YYYY-MM-DD
}

export interface AddressDetails {
  addressLine1?: string;
  addressLine2?: string;
  villageOrTown?: string;
  district?: string;
  state?: string;
  pincode?: string;
}

export interface BankDetails {
  accountHolderName?: string;
  bankName?: string;
  branchName?: string;
  accountNumberMasked?: string; // Masked representation, e.g. XXXX-XXXX-1234
  ifsc?: string;
}

export type SupportedLanguage = "en" | "ta";

export interface StudentPreferences {
  preferredLanguage: SupportedLanguage;
  voiceEnabled: boolean;
}

export interface StudentProfile {
  personal: PersonalDetails;
  academic: AcademicDetails;
  family: FamilyDetails;
  income: IncomeDetails;
  address: AddressDetails;
  bank: BankDetails;
  preferences: StudentPreferences;
}
