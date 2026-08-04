import { Scholarship, StudentProfile, ScholarshipEligibilityResult } from "@/types";
import { evaluateScholarship } from "./evaluateScholarship";

export function evaluateEligibility(
  scholarships: Scholarship[],
  profile: StudentProfile
): ScholarshipEligibilityResult[] {
  const results: ScholarshipEligibilityResult[] = scholarships.map((sc) =>
    evaluateScholarship(sc, profile)
  );

  // Deterministic Ranking Sort
  results.sort((a, b) => {
    // 1. Overall Status rank: ELIGIBLE (3) > POSSIBLY_ELIGIBLE (2) > NOT_ELIGIBLE (1)
    const statusWeight = { ELIGIBLE: 3, POSSIBLY_ELIGIBLE: 2, NOT_ELIGIBLE: 1 };
    const statusDiff = statusWeight[b.overallStatus] - statusWeight[a.overallStatus];
    if (statusDiff !== 0) return statusDiff;

    // 2. Recommendation Score
    const scoreDiff = b.recommendationScore - a.recommendationScore;
    if (scoreDiff !== 0) return scoreDiff;

    // 3. Confirmed Criteria Count
    return b.confirmedCriteriaCount - a.confirmedCriteriaCount;
  });

  return results;
}
