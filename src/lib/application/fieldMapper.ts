import {
  StudentProfile,
  StudentDocument,
  Scholarship,
  ApplicationField,
  ApplicationFieldSection,
  ApplicationFieldSource,
} from "@/types";
import { maskBankAccount } from "@/lib/documents/masking";

export interface ApplicationProgressInfo {
  completedCount: number;
  totalCount: number;
  percentage: number;
  missingFields: string[];
}

export function mapStudentDataToApplicationFields(
  profile: StudentProfile,
  documents: StudentDocument[],
  scholarship?: Scholarship
): ApplicationField[] {
  const fields: ApplicationField[] = [];

  // Helper to lookup source document for a key
  const getDocSource = (key: string): { docId?: string; docLabel?: string } => {
    for (const doc of documents) {
      if (doc.status === "VERIFIED" && doc.extractedFields) {
        const match = doc.extractedFields.find((f) => f.key === key);
        if (match) {
          const docTypeLabel =
            doc.type === "INCOME_CERTIFICATE"
              ? "Income Certificate"
              : doc.type === "COMMUNITY_CERTIFICATE"
              ? "Community Certificate"
              : doc.type === "MARKSHEET"
              ? "Marksheet"
              : doc.type === "BANK_PASSBOOK"
              ? "Bank Passbook"
              : doc.type === "AADHAAR"
              ? "Aadhaar Card"
              : "Verified Document";
          return { docId: doc.id, docLabel: `Verified from ${docTypeLabel}` };
        }
      }
    }
    return {};
  };

  const addField = (
    id: string,
    section: ApplicationFieldSection,
    label: string,
    val: string | number | undefined,
    required = true,
    keyForDocLookup?: string,
    customMask?: (s: string) => string
  ) => {
    let rawVal = val !== undefined && val !== null ? String(val).trim() : "";
    if (customMask && rawVal) {
      rawVal = customMask(rawVal);
    }

    const docSource = keyForDocLookup ? getDocSource(keyForDocLookup) : {};
    const isFromDoc = !!docSource.docId;

    const source: ApplicationFieldSource = isFromDoc ? "VERIFIED_DOCUMENT" : "PROFILE";
    const sourceLabel = docSource.docLabel || "Verified Student Profile";

    const isMissing = !rawVal;

    fields.push({
      id,
      section,
      label,
      value: rawVal,
      source,
      sourceLabel,
      status: isMissing ? "MISSING" : "AUTO_FILLED",
      required,
      editable: true,
      sourceDocumentId: docSource.docId,
    });
  };

  // 1. Personal Details Section
  addField("applicantName", "PERSONAL", "Applicant Name", profile.personal.fullName, true, "fullName");
  addField("dateOfBirth", "PERSONAL", "Date of Birth", profile.personal.dateOfBirth, true, "dateOfBirth");
  addField("gender", "PERSONAL", "Gender", profile.personal.gender, true, "gender");
  addField("mobile", "PERSONAL", "Mobile Number", profile.personal.mobile, true, "mobile");
  addField("email", "PERSONAL", "Email Address", profile.personal.email, true, "email");
  addField("category", "PERSONAL", "Category / Community", profile.personal.category, true, "category");

  // 2. Academic Details Section
  addField("institutionName", "ACADEMIC", "Institution Name", profile.academic.institutionName, true, "institutionName");
  addField("courseName", "ACADEMIC", "Course Name", profile.academic.courseName, true, "courseName");
  addField("educationLevel", "ACADEMIC", "Education Level", profile.academic.currentEducationLevel, true);
  addField("yearOfStudy", "ACADEMIC", "Year of Study", profile.academic.yearOfStudy, true);
  addField(
    "previousPercentage",
    "ACADEMIC",
    "Previous Exam Percentage",
    profile.academic.previousPercentage !== undefined ? `${profile.academic.previousPercentage}%` : undefined,
    true,
    "previousPercentage"
  );

  // 3. Address Details Section
  addField("state", "ADDRESS", "State", profile.address.state, true, "state");
  addField("district", "ADDRESS", "District", profile.address.district, true, "district");
  addField("pincode", "ADDRESS", "PIN Code", profile.address.pincode, true, "pincode");

  // 4. Family / Income Details Section
  addField(
    "annualFamilyIncome",
    "INCOME",
    "Annual Family Income",
    profile.income.annualFamilyIncome !== undefined ? `₹${profile.income.annualFamilyIncome.toLocaleString()}` : undefined,
    true,
    "annualFamilyIncome"
  );

  // 5. Selected Scholarship Section
  addField("selectedScholarshipName", "SCHOLARSHIP", "Selected Scholarship", scholarship?.name, true);
  addField("scholarshipProvider", "SCHOLARSHIP", "Scheme Provider", scholarship?.provider, false);

  // 6. Bank Details Section (Only display bank details if present)
  if (profile.bank.bankName || profile.bank.accountNumberMasked || profile.bank.ifsc) {
    addField("accountHolderName", "BANK", "Account Holder Name", profile.bank.accountHolderName, false, "accountHolderName");
    addField("bankName", "BANK", "Bank Name", profile.bank.bankName, false, "bankName");
    addField("ifscCode", "BANK", "IFSC Code", profile.bank.ifsc, false, "ifscCode");
    addField(
      "accountNumber",
      "BANK",
      "Account Number (Masked)",
      profile.bank.accountNumberMasked,
      false,
      "accountNumber",
      maskBankAccount
    );
  }

  return fields;
}

export function calculateApplicationProgress(fields: ApplicationField[]): ApplicationProgressInfo {
  const requiredFields = fields.filter((f) => f.required);
  const totalCount = requiredFields.length;

  const missingFieldLabels: string[] = [];
  let completedCount = 0;

  for (const field of requiredFields) {
    if (field.value && field.status !== "MISSING") {
      completedCount += 1;
    } else {
      missingFieldLabels.push(field.label);
    }
  }

  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return {
    completedCount,
    totalCount,
    percentage,
    missingFields: missingFieldLabels,
  };
}
