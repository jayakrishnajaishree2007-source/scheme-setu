import {
  Scholarship,
  StudentProfile,
  ScholarshipEligibilityResult,
  RuleEvaluation,
  OverallEligibilityStatus,
} from "@/types";
import { evaluateRule } from "./evaluateRule";

export function evaluateScholarship(
  scholarship: Scholarship,
  profile: StudentProfile
): ScholarshipEligibilityResult {
  const passedRules: RuleEvaluation[] = [];
  const failedRules: RuleEvaluation[] = [];
  const unknownRules: RuleEvaluation[] = [];
  const missingCriteria: string[] = [];

  scholarship.eligibilityRules.forEach((rule) => {
    const evalRes = evaluateRule(rule, profile);

    if (evalRes.status === "PASS") {
      passedRules.push(evalRes);
    } else if (evalRes.status === "FAIL") {
      failedRules.push(evalRes);
    } else {
      unknownRules.push(evalRes);
      missingCriteria.push(rule.description);
    }
  });

  // Calculate Overall Eligibility Status
  let overallStatus: OverallEligibilityStatus = "ELIGIBLE";

  const hasRequiredFail = failedRules.some((r) => r.isRequired);
  const hasRequiredUnknown = unknownRules.some((r) => r.isRequired);

  if (hasRequiredFail) {
    overallStatus = "NOT_ELIGIBLE";
  } else if (hasRequiredUnknown) {
    overallStatus = "POSSIBLY_ELIGIBLE";
  }

  const confirmedCriteriaCount = passedRules.length;
  const totalCriteriaCount = scholarship.eligibilityRules.length;

  // Deterministic Recommendation Score Formula:
  // ELIGIBLE = 100 base + confirmedCriteriaCount
  // POSSIBLY_ELIGIBLE = 50 base + (confirmedCriteriaCount / totalCriteriaCount) * 40
  // NOT_ELIGIBLE = 0
  let recommendationScore = 0;
  if (overallStatus === "ELIGIBLE") {
    recommendationScore = 100 + confirmedCriteriaCount;
  } else if (overallStatus === "POSSIBLY_ELIGIBLE") {
    recommendationScore = totalCriteriaCount > 0 ? 50 + Math.round((confirmedCriteriaCount / totalCriteriaCount) * 40) : 50;
  }

  return {
    scholarship,
    overallStatus,
    passedRules,
    failedRules,
    unknownRules,
    missingCriteria,
    confirmedCriteriaCount,
    totalCriteriaCount,
    recommendationScore,
  };
}
