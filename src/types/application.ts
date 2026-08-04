import { StudentProfile } from "./student";
import { StudentDocument } from "./documents";
import { Scholarship, ScholarshipEligibilityResult } from "./scholarship";

export type ApplicationStatus =
  | "DRAFT"
  | "COLLECTING_PROFILE"
  | "COLLECTING_DOCUMENTS"
  | "VERIFYING_DOCUMENTS"
  | "CHECKING_ELIGIBILITY"
  | "PREPARING_FORM"
  | "READY_FOR_REVIEW"
  | "APPROVED_BY_STUDENT"
  | "MOCK_SUBMITTING"
  | "MOCK_SUBMITTED";

export type ApplicationFieldSection =
  | "PERSONAL"
  | "ACADEMIC"
  | "ADDRESS"
  | "INCOME"
  | "SCHOLARSHIP"
  | "BANK";

export type ApplicationFieldSource =
  | "PROFILE"
  | "VERIFIED_DOCUMENT"
  | "STUDENT_REVIEW";

export type ApplicationFieldStatus =
  | "AUTO_FILLED"
  | "NEEDS_REVIEW"
  | "MISSING"
  | "CONFIRMED";

export interface ApplicationField {
  id: string;
  section: ApplicationFieldSection;
  label: string;
  value: string;
  source: ApplicationFieldSource;
  sourceLabel?: string;
  status: ApplicationFieldStatus;
  required: boolean;
  editable: boolean;
  sourceDocumentId?: string;
}

export interface ApplicationValidationError {
  fieldId: string;
  section: ApplicationFieldSection;
  message: string;
  severity: "WARNING" | "ERROR";
}

export interface ScholarshipApplication {
  id: string;
  studentProfile: StudentProfile;
  documents: StudentDocument[];
  selectedScholarship?: Scholarship;
  eligibility?: ScholarshipEligibilityResult;
  formFields: ApplicationField[];
  missingFields: string[];
  validationErrors: ApplicationValidationError[];
  readiness: number; // 0 to 100 percentage
  status: ApplicationStatus;
  createdAt: string; // ISO String
  updatedAt: string; // ISO String
}
