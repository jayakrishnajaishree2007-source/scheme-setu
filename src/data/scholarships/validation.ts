import { Scholarship, EligibilityOperator } from "@/types/scholarship";

const VALID_OPERATORS: Set<EligibilityOperator> = new Set([
  "EQUALS",
  "NOT_EQUALS",
  "IN",
  "NOT_IN",
  "GREATER_THAN",
  "GREATER_THAN_OR_EQUAL",
  "LESS_THAN",
  "LESS_THAN_OR_EQUAL",
  "BETWEEN",
  "EXISTS",
  "NOT_EXISTS",
]);

export interface SchemaValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateScholarshipSchema(scholarship: Scholarship): SchemaValidationResult {
  const errors: string[] = [];

  if (!scholarship.id) errors.push("Scholarship missing ID");
  if (!scholarship.name) errors.push(`Scholarship ${scholarship.id || "unknown"} missing name`);
  if (!scholarship.schemaVersion) errors.push(`Scholarship ${scholarship.name} missing schemaVersion`);

  if (!scholarship.isTestFixture && !scholarship.source) {
    errors.push(`Production scholarship '${scholarship.name}' must have source provenance`);
  }

  scholarship.eligibilityRules.forEach((rule, idx) => {
    if (!rule.id) errors.push(`Rule #${idx + 1} in '${scholarship.name}' missing ID`);
    if (!rule.field) errors.push(`Rule '${rule.id}' in '${scholarship.name}' missing profile field path`);
    if (!VALID_OPERATORS.has(rule.operator)) {
      errors.push(`Rule '${rule.id}' in '${scholarship.name}' uses invalid operator '${rule.operator}'`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}
