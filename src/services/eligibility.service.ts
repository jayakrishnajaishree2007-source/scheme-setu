import { StudentProfile, ScholarshipEligibilityResult } from "@/types";
import { getAvailableScholarships } from "@/data/scholarships/scholarships";
import { evaluateEligibility } from "@/lib/eligibility/engine";

export class EligibilityService {
  async checkEligibility(profile: StudentProfile): Promise<ScholarshipEligibilityResult[]> {
    // Pure local execution of deterministic eligibility rules
    const scholarships = getAvailableScholarships(true);
    return evaluateEligibility(scholarships, profile);
  }
}

export const eligibilityService = new EligibilityService();
