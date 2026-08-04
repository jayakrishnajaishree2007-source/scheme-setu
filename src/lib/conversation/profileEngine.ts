import { StudentProfile } from "@/types";
import {
  PROFILE_FIELDS,
  ProfileFieldId,
  ProfileFieldDef,
} from "./profileFields";

export interface ConversationTurnResult {
  accepted: boolean;
  profileUpdate?: Partial<StudentProfile>;
  activeField: ProfileFieldId | null;
  assistantMessage: string;
  quickReplies?: string[];
  profileComplete: boolean;
  nextAction?: "ASK_PROFILE_FIELD" | "GO_TO_DOCUMENTS";
}

export function findNextMissingField(profile: StudentProfile): ProfileFieldId | null {
  for (const field of PROFILE_FIELDS) {
    const val = field.getValue(profile);
    if (val === undefined || val === null || val === "") {
      return field.id;
    }
  }
  return null;
}

export function getFieldDefinition(id: ProfileFieldId): ProfileFieldDef {
  const def = PROFILE_FIELDS.find((f) => f.id === id);
  if (!def) {
    throw new Error(`Profile field definition not found for id: ${id}`);
  }
  return def;
}

export function getInitialTurn(profile: StudentProfile): ConversationTurnResult {
  const nextField = findNextMissingField(profile);

  if (!nextField) {
    return {
      accepted: true,
      activeField: null,
      assistantMessage:
        "Great — I have the basic information needed for your scholarship profile. Next, we'll verify the documents needed for your application.",
      profileComplete: true,
      nextAction: "GO_TO_DOCUMENTS",
    };
  }

  const fieldDef = getFieldDefinition(nextField);
  return {
    accepted: true,
    activeField: nextField,
    assistantMessage: `Hi, I'm Scheme Setu AI. I'll help you prepare your scholarship application step by step.\n\n${fieldDef.question}`,
    quickReplies: fieldDef.quickReplies,
    profileComplete: false,
    nextAction: "ASK_PROFILE_FIELD",
  };
}

export function processUserTurn(
  userInput: string,
  activeField: ProfileFieldId | null,
  profile: StudentProfile
): ConversationTurnResult {
  // If active field wasn't provided, infer next missing field
  const currentFieldId = activeField || findNextMissingField(profile);

  if (!currentFieldId) {
    return {
      accepted: true,
      activeField: null,
      assistantMessage:
        "Great — I have the basic information needed for your scholarship profile. Next, we'll verify the documents needed for your application.",
      profileComplete: true,
      nextAction: "GO_TO_DOCUMENTS",
    };
  }

  const currentDef = getFieldDefinition(currentFieldId);
  const validationRes = currentDef.validateAndNormalize(userInput);

  // Validation Failed -> Do NOT advance active field, preserve profile, return correction message
  if (!validationRes.valid) {
    return {
      accepted: false,
      activeField: currentFieldId,
      assistantMessage: validationRes.error,
      quickReplies: currentDef.quickReplies,
      profileComplete: false,
      nextAction: "ASK_PROFILE_FIELD",
    };
  }

  // Validation Succeeded -> Apply update & find next missing field
  const updatedProfile: StudentProfile = {
    ...profile,
    personal: { ...profile.personal, ...(validationRes.profileUpdate.personal || {}) },
    academic: { ...profile.academic, ...(validationRes.profileUpdate.academic || {}) },
    family: { ...profile.family, ...(validationRes.profileUpdate.family || {}) },
    income: { ...profile.income, ...(validationRes.profileUpdate.income || {}) },
    address: { ...profile.address, ...(validationRes.profileUpdate.address || {}) },
    bank: { ...profile.bank, ...(validationRes.profileUpdate.bank || {}) },
    preferences: { ...profile.preferences, ...(validationRes.profileUpdate.preferences || {}) },
  };

  const nextFieldId = findNextMissingField(updatedProfile);

  if (!nextFieldId) {
    return {
      accepted: true,
      profileUpdate: validationRes.profileUpdate,
      activeField: null,
      assistantMessage:
        "Great — I have the basic information needed for your scholarship profile. Next, we'll verify the documents needed for your application.",
      profileComplete: true,
      nextAction: "GO_TO_DOCUMENTS",
    };
  }

  const nextDef = getFieldDefinition(nextFieldId);
  return {
    accepted: true,
    profileUpdate: validationRes.profileUpdate,
    activeField: nextFieldId,
    assistantMessage: nextDef.question,
    quickReplies: nextDef.quickReplies,
    profileComplete: false,
    nextAction: "ASK_PROFILE_FIELD",
  };
}
