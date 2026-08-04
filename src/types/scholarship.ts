import { DocumentType } from "./documents";

export type EligibilityOperator =
  | "EQUALS"
  | "NOT_EQUALS"
  | "IN"
  | "NOT_IN"
  | "GREATER_THAN"
  | "GREATER_THAN_OR_EQUAL"
  | "LESS_THAN"
  | "LESS_THAN_OR_EQUAL"
  | "BETWEEN"
  | "EXISTS"
  | "NOT_EXISTS";

export interface ScholarshipSource {
  title: string;
  url?: string;
  documentName?: string;
  page?: number;
  lastVerifiedAt?: string;
}

export interface EligibilityRule {
  id: string;
  field: string; // canonical StudentProfile path e.g. "income.annualFamilyIncome"
  operator: EligibilityOperator;
  value?: unknown; // number, string, array e.g. [min, max] for BETWEEN
  required: boolean; // mandatory vs preference rule
  description: string;
  sourceId?: string;
  isExclusion?: boolean; // if true and condition evaluates to true, applicant is excluded
}

export interface RequiredDocument {
  type: DocumentType;
  mandatory: boolean;
  notes?: string;
}

export interface Scholarship {
  schemaVersion: number;
  id: string;
  name: string;
  provider: string;
  description: string;
  benefit: string;
  applicationDeadline: string;
  eligibilityRules: EligibilityRule[];
  requiredDocuments: DocumentType[];
  source?: ScholarshipSource;
  lastVerifiedAt?: string;
  isTestFixture?: boolean;
}

export type EvaluationStatus = "PASS" | "FAIL" | "UNKNOWN";

export type OverallEligibilityStatus = "ELIGIBLE" | "POSSIBLY_ELIGIBLE" | "NOT_ELIGIBLE";

// Backward compatibility alias for application status badge and application state
export type EligibilityStatus = OverallEligibilityStatus;

export interface RuleEvaluation {
  ruleId: string;
  status: EvaluationStatus;
  actualValue?: unknown;
  expectedValue?: unknown;
  reason: string;
  sourceId?: string;
  isExclusion?: boolean;
  isRequired: boolean;
}

export interface ScholarshipEligibilityResult {
  scholarship: Scholarship;
  overallStatus: OverallEligibilityStatus;
  passedRules: RuleEvaluation[];
  failedRules: RuleEvaluation[];
  unknownRules: RuleEvaluation[];
  missingCriteria: string[];
  confirmedCriteriaCount: number;
  totalCriteriaCount: number;
  recommendationScore: number;
}

// Backward compatibility alias for application state
export type EligibilityResult = ScholarshipEligibilityResult;
