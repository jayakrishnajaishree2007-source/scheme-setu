import { StudentProfile } from "@/types";

export const emptyStudentProfile: StudentProfile = {
  personal: {},
  academic: {},
  family: {},
  income: {},
  address: {},
  bank: {},
  preferences: {
    preferredLanguage: "en",
    voiceEnabled: true
  }
};

export const sampleDevProfile: StudentProfile = {
  personal: {
    fullName: "Ananya Ramesh",
    dateOfBirth: "2004-05-14",
    gender: "FEMALE",
    mobile: "+91 9876543210",
    email: "ananya.r@example.com",
    aadhaarLast4: "4321",
    category: "OBC",
    disabilityStatus: "NONE"
  },
  academic: {
    currentEducationLevel: "Undergraduate",
    institutionName: "Madras Institute of Technology",
    institutionType: "GOVERNMENT",
    courseName: "B.Tech Computer Science",
    yearOfStudy: 2,
    previousQualification: "Higher Secondary",
    previousPercentage: 92.4,
    boardOrUniversity: "State Board",
    admissionYear: 2024
  },
  family: {
    fatherName: "Ramesh K",
    motherName: "Sunitha R",
    familySize: 4
  },
  income: {
    annualFamilyIncome: 180000,
    incomeSource: "Agriculture & Small Enterprise",
    incomeCertificateNumber: "INC/2025/89201",
    incomeCertificateIssuedDate: "2025-04-10"
  },
  address: {
    addressLine1: "12 Gandhi Road",
    villageOrTown: "Tambaram",
    district: "Chengalpattu",
    state: "Tamil Nadu",
    pincode: "600045"
  },
  bank: {
    accountHolderName: "Ananya Ramesh",
    bankName: "State Bank of India",
    branchName: "Tambaram Main Branch",
    accountNumberMasked: "XXXX-XXXX-8821",
    ifsc: "SBIN0001234"
  },
  preferences: {
    preferredLanguage: "en",
    voiceEnabled: true
  }
};
