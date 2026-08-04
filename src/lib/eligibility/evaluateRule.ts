import { EligibilityRule, RuleEvaluation, StudentProfile } from "@/types";

// Resolves nested path e.g. "income.annualFamilyIncome" on StudentProfile
export function getProfileValueByPath(profile: StudentProfile, path: string): unknown {
  const parts = path.split(".");
  let current: unknown = profile;

  for (const part of parts) {
    if (current === undefined || current === null || typeof current !== "object") {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }

  return current;
}

export function evaluateRule(rule: EligibilityRule, profile: StudentProfile): RuleEvaluation {
  const rawValue = getProfileValueByPath(profile, rule.field);

  // Missing profile field handling
  const isMissing =
    rawValue === undefined ||
    rawValue === null ||
    rawValue === "" ||
    (Array.isArray(rawValue) && rawValue.length === 0);

  // Operator EXISTS and NOT_EXISTS evaluate presence directly
  if (rule.operator === "EXISTS") {
    const pass = !isMissing;
    return {
      ruleId: rule.id,
      status: pass ? "PASS" : "FAIL",
      actualValue: rawValue,
      expectedValue: "EXISTS",
      reason: pass ? `${rule.description} (Confirmed)` : `Missing required profile detail: ${rule.description}`,
      isRequired: rule.required,
      isExclusion: rule.isExclusion,
    };
  }

  if (rule.operator === "NOT_EXISTS") {
    const pass = isMissing;
    return {
      ruleId: rule.id,
      status: pass ? "PASS" : "FAIL",
      actualValue: rawValue,
      expectedValue: "NOT_EXISTS",
      reason: pass ? `${rule.description} (Confirmed)` : `Found detail when none expected: ${rule.description}`,
      isRequired: rule.required,
      isExclusion: rule.isExclusion,
    };
  }

  // If value is missing for other operators, status MUST BE UNKNOWN!
  if (isMissing) {
    return {
      ruleId: rule.id,
      status: "UNKNOWN",
      actualValue: undefined,
      expectedValue: rule.value,
      reason: `Information needed: ${rule.description}`,
      isRequired: rule.required,
      isExclusion: rule.isExclusion,
    };
  }

  // Perform operator evaluation
  let pass = false;

  switch (rule.operator) {
    case "EQUALS": {
      const normActual = String(rawValue).trim().toLowerCase();
      const normExpected = String(rule.value).trim().toLowerCase();
      pass = normActual === normExpected;
      break;
    }
    case "NOT_EQUALS": {
      const normActual = String(rawValue).trim().toLowerCase();
      const normExpected = String(rule.value).trim().toLowerCase();
      pass = normActual !== normExpected;
      break;
    }
    case "IN": {
      if (Array.isArray(rule.value)) {
        const normActual = String(rawValue).trim().toLowerCase();
        pass = rule.value.map((v) => String(v).trim().toLowerCase()).includes(normActual);
      }
      break;
    }
    case "NOT_IN": {
      if (Array.isArray(rule.value)) {
        const normActual = String(rawValue).trim().toLowerCase();
        pass = !rule.value.map((v) => String(v).trim().toLowerCase()).includes(normActual);
      }
      break;
    }
    case "GREATER_THAN": {
      const numAct = typeof rawValue === "number" ? rawValue : parseFloat(String(rawValue));
      const numExp = typeof rule.value === "number" ? rule.value : parseFloat(String(rule.value));
      if (isNaN(numAct) || isNaN(numExp)) return { ruleId: rule.id, status: "UNKNOWN", actualValue: rawValue, expectedValue: rule.value, reason: `Invalid numeric data for ${rule.description}`, isRequired: rule.required, isExclusion: rule.isExclusion };
      pass = numAct > numExp;
      break;
    }
    case "GREATER_THAN_OR_EQUAL": {
      const numAct = typeof rawValue === "number" ? rawValue : parseFloat(String(rawValue));
      const numExp = typeof rule.value === "number" ? rule.value : parseFloat(String(rule.value));
      if (isNaN(numAct) || isNaN(numExp)) return { ruleId: rule.id, status: "UNKNOWN", actualValue: rawValue, expectedValue: rule.value, reason: `Invalid numeric data for ${rule.description}`, isRequired: rule.required, isExclusion: rule.isExclusion };
      pass = numAct >= numExp;
      break;
    }
    case "LESS_THAN": {
      const numAct = typeof rawValue === "number" ? rawValue : parseFloat(String(rawValue));
      const numExp = typeof rule.value === "number" ? rule.value : parseFloat(String(rule.value));
      if (isNaN(numAct) || isNaN(numExp)) return { ruleId: rule.id, status: "UNKNOWN", actualValue: rawValue, expectedValue: rule.value, reason: `Invalid numeric data for ${rule.description}`, isRequired: rule.required, isExclusion: rule.isExclusion };
      pass = numAct < numExp;
      break;
    }
    case "LESS_THAN_OR_EQUAL": {
      const numAct = typeof rawValue === "number" ? rawValue : parseFloat(String(rawValue));
      const numExp = typeof rule.value === "number" ? rule.value : parseFloat(String(rule.value));
      if (isNaN(numAct) || isNaN(numExp)) return { ruleId: rule.id, status: "UNKNOWN", actualValue: rawValue, expectedValue: rule.value, reason: `Invalid numeric data for ${rule.description}`, isRequired: rule.required, isExclusion: rule.isExclusion };
      pass = numAct <= numExp;
      break;
    }
    case "BETWEEN": {
      if (Array.isArray(rule.value) && rule.value.length === 2) {
        const numAct = typeof rawValue === "number" ? rawValue : parseFloat(String(rawValue));
        const min = typeof rule.value[0] === "number" ? rule.value[0] : parseFloat(String(rule.value[0]));
        const max = typeof rule.value[1] === "number" ? rule.value[1] : parseFloat(String(rule.value[1]));
        if (isNaN(numAct) || isNaN(min) || isNaN(max)) return { ruleId: rule.id, status: "UNKNOWN", actualValue: rawValue, expectedValue: rule.value, reason: `Invalid numeric range data for ${rule.description}`, isRequired: rule.required, isExclusion: rule.isExclusion };
        pass = numAct >= min && numAct <= max;
      }
      break;
    }
  }

  // Handle Exclusion rules (if rule isExclusion=true, pass means applicant is excluded -> status FAIL)
  if (rule.isExclusion) {
    return {
      ruleId: rule.id,
      status: pass ? "FAIL" : "PASS",
      actualValue: rawValue,
      expectedValue: rule.value,
      reason: pass ? `Exclusion triggered: ${rule.description}` : `No exclusion: ${rule.description}`,
      isRequired: rule.required,
      isExclusion: true,
    };
  }

  return {
    ruleId: rule.id,
    status: pass ? "PASS" : "FAIL",
    actualValue: rawValue,
    expectedValue: rule.value,
    reason: pass ? `${rule.description} (Confirmed)` : `Criteria not met: ${rule.description}`,
    isRequired: rule.required,
    isExclusion: false,
  };
}
