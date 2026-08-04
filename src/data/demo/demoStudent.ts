import {
  StudentProfile,
  StudentDocument,
  Scholarship,
} from "@/types";
import { ApplicationState } from "@/context/ApplicationContext";
import { getInitialTrackingStages } from "@/lib/tracking/mockTracking";
import { mapStudentDataToApplicationFields } from "@/lib/application/fieldMapper";

export const DEMO_STUDENT_PROFILE: StudentProfile = {
  personal: {
    fullName: "Ananya Ramesh",
    dateOfBirth: "2005-11-15",
    gender: "FEMALE",
    mobile: "+91 98765 43210",
    email: "ananya.ramesh@example.com",
    aadhaarLast4: "4321",
    category: "OBC",
    disabilityStatus: "NONE",
  },
  academic: {
    currentEducationLevel: "Undergraduate",
    institutionName: "Madras Institute of Technology",
    institutionType: "GOVERNMENT",
    courseName: "B.Tech Computer Technology",
    yearOfStudy: 2,
    previousPercentage: 91.5,
    boardOrUniversity: "Anna University",
    admissionYear: 2024,
  },
  family: {
    fatherName: "Ramesh Sundaram",
    motherName: "Kavitha Ramesh",
    familySize: 4,
  },
  income: {
    annualFamilyIncome: 220000,
    incomeSource: "Salaried",
    incomeCertificateNumber: "TN-INC-2025-889900",
  },
  address: {
    addressLine1: "12 Gandhi Nagar, Chromepet",
    villageOrTown: "Chromepet",
    district: "Chennai",
    state: "Tamil Nadu",
    pincode: "600044",
  },
  bank: {
    accountHolderName: "Ananya Ramesh",
    bankName: "State Bank of India",
    branchName: "Chromepet Branch",
    accountNumberMasked: "XXXXXX0123",
    ifsc: "SBIN0001234",
  },
  preferences: {
    preferredLanguage: "en",
    voiceEnabled: true,
  },
};

export const DEMO_SELECTED_SCHOLARSHIP: Scholarship = {
  schemaVersion: 1,
  id: "demo-sch-obc",
  name: "Post Matric Scholarship for OBC Students",
  provider: "Ministry of Social Justice & Empowerment",
  description: "Financial assistance for post-secondary education of OBC students.",
  benefit: "₹50,000 / year",
  applicationDeadline: "2026-11-30",
  requiredDocuments: ["MARKSHEET", "INCOME_CERTIFICATE", "COMMUNITY_CERTIFICATE"],
  eligibilityRules: [
    {
      id: "r-inc",
      field: "income.annualFamilyIncome",
      operator: "LESS_THAN_OR_EQUAL",
      value: 250000,
      required: true,
      description: "Annual family income must be <= ₹2,50,000",
    },
    {
      id: "r-marks",
      field: "academic.previousPercentage",
      operator: "GREATER_THAN_OR_EQUAL",
      value: 75,
      required: true,
      description: "Previous exam percentage must be >= 75%",
    },
  ],
  source: {
    title: "Official Government Portal Guidelines",
    documentName: "OBC_Guidelines_2025.pdf",
    page: 4,
    lastVerifiedAt: "2026-01-15",
  },
};

export const DEMO_DOCUMENTS: StudentDocument[] = [
  {
    id: "demo-doc-1",
    type: "MARKSHEET",
    fileName: "Ananya_HSC_Marksheet.pdf",
    mimeType: "application/pdf",
    size: 450000,
    status: "VERIFIED",
    verificationStatus: "VERIFIED",
    uploadedAt: new Date().toISOString(),
    extractedFields: [
      { key: "fullName", label: "Student Name", value: "Ananya Ramesh", verified: true, sourceDocumentId: "demo-doc-1" },
      { key: "institutionName", label: "Institution", value: "Madras Institute of Technology", verified: true, sourceDocumentId: "demo-doc-1" },
      { key: "courseName", label: "Course", value: "B.Tech Computer Technology", verified: true, sourceDocumentId: "demo-doc-1" },
      { key: "previousPercentage", label: "Percentage", value: "91.5%", verified: true, sourceDocumentId: "demo-doc-1" },
    ],
  },
  {
    id: "demo-doc-2",
    type: "INCOME_CERTIFICATE",
    fileName: "Income_Certificate_2025.pdf",
    mimeType: "application/pdf",
    size: 320000,
    status: "VERIFIED",
    verificationStatus: "VERIFIED",
    uploadedAt: new Date().toISOString(),
    extractedFields: [
      { key: "fullName", label: "Applicant Name", value: "Ananya Ramesh", verified: true, sourceDocumentId: "demo-doc-2" },
      { key: "annualFamilyIncome", label: "Annual Income", value: "220000", verified: true, sourceDocumentId: "demo-doc-2" },
    ],
  },
  {
    id: "demo-doc-3",
    type: "COMMUNITY_CERTIFICATE",
    fileName: "OBC_Community_Certificate.pdf",
    mimeType: "application/pdf",
    size: 280000,
    status: "VERIFIED",
    verificationStatus: "VERIFIED",
    uploadedAt: new Date().toISOString(),
    extractedFields: [
      { key: "fullName", label: "Applicant Name", value: "Ananya Ramesh", verified: true, sourceDocumentId: "demo-doc-3" },
      { key: "category", label: "Category", value: "OBC", verified: true, sourceDocumentId: "demo-doc-3" },
    ],
  },
];

export function initializeDemoApplicationState(): ApplicationState {
  const formFields = mapStudentDataToApplicationFields(
    DEMO_STUDENT_PROFILE,
    DEMO_DOCUMENTS,
    DEMO_SELECTED_SCHOLARSHIP
  );

  return {
    isDemoMode: true,
    studentProfile: DEMO_STUDENT_PROFILE,
    activeProfileField: null,
    documents: DEMO_DOCUMENTS,
    conversation: [
      {
        id: "msg-demo-welcome",
        role: "ASSISTANT",
        type: "TEXT",
        content: "Welcome to Scheme Setu AI! Demo Mode has loaded Ananya Ramesh's fictional student profile for instant hackathon evaluation.",
        timestamp: new Date().toISOString(),
        status: "DELIVERED",
      },
    ],
    selectedScholarship: DEMO_SELECTED_SCHOLARSHIP,
    eligibility: undefined,
    eligibilityResults: [
      {
        scholarship: DEMO_SELECTED_SCHOLARSHIP,
        overallStatus: "ELIGIBLE",
        passedRules: [
          {
            ruleId: "r-inc",
            status: "PASS",
            actualValue: 220000,
            expectedValue: 250000,
            reason: "Annual income ₹2,20,000 is below the limit of ₹2,50,000",
            isRequired: true,
          },
          {
            ruleId: "r-marks",
            status: "PASS",
            actualValue: 91.5,
            expectedValue: 75,
            reason: "Previous marks 91.5% exceeds required 75%",
            isRequired: true,
          },
        ],
        failedRules: [],
        unknownRules: [],
        missingCriteria: [],
        confirmedCriteriaCount: 2,
        totalCriteriaCount: 2,
        recommendationScore: 102,
      },
    ],
    formFields,
    applicationStatus: "PREPARING_FORM",
    mockSubmissionData: undefined,
    trackingStages: getInitialTrackingStages(),
    readiness: 100,
  };
}
