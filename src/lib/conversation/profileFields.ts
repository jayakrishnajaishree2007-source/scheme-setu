import {
  StudentProfile,
  Gender,
  StudentCategory,
  DisabilityStatus,
} from "@/types";

export type ProfileFieldId =
  | "fullName"
  | "dateOfBirth"
  | "gender"
  | "mobile"
  | "email"
  | "state"
  | "district"
  | "pincode"
  | "category"
  | "disabilityStatus"
  | "currentEducationLevel"
  | "institutionName"
  | "courseName"
  | "yearOfStudy"
  | "previousPercentage"
  | "annualFamilyIncome";

export interface ProfileFieldDef {
  id: ProfileFieldId;
  section: keyof StudentProfile;
  label: string;
  question: string;
  errorMessage: string;
  quickReplies?: string[];
  getValue: (profile: StudentProfile) => unknown;
  validateAndNormalize: (
    input: string
  ) => { valid: true; value: unknown; profileUpdate: Partial<StudentProfile> } | { valid: false; error: string };
}

export const INDIAN_STATES_AND_UTS = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

// Centralized Configuration of 16 Prompt 3 Profile Fields
export const PROFILE_FIELDS: ProfileFieldDef[] = [
  {
    id: "fullName",
    section: "personal",
    label: "Full Name",
    question: "What's your full name?",
    errorMessage: "Please enter your full name as it appears on your academic records.",
    getValue: (p) => p.personal.fullName,
    validateAndNormalize: (input) => {
      const trimmed = input.trim();
      if (trimmed.length < 2) {
        return { valid: false, error: "Please enter your full name as it appears on your academic records." };
      }
      return {
        valid: true,
        value: trimmed,
        profileUpdate: { personal: { fullName: trimmed } },
      };
    },
  },
  {
    id: "dateOfBirth",
    section: "personal",
    label: "Date of Birth",
    question: "What is your date of birth? (e.g. YYYY-MM-DD or DD/MM/YYYY)",
    errorMessage: "Please enter a valid date of birth in format YYYY-MM-DD or DD/MM/YYYY.",
    getValue: (p) => p.personal.dateOfBirth,
    validateAndNormalize: (input) => {
      const trimmed = input.trim();
      let year: number, month: number, day: number;

      // YYYY-MM-DD
      const isoMatch = trimmed.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
      // DD-MM-YYYY
      const ddmmyyyyMatch = trimmed.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);

      if (isoMatch) {
        year = parseInt(isoMatch[1], 10);
        month = parseInt(isoMatch[2], 10);
        day = parseInt(isoMatch[3], 10);
      } else if (ddmmyyyyMatch) {
        day = parseInt(ddmmyyyyMatch[1], 10);
        month = parseInt(ddmmyyyyMatch[2], 10);
        year = parseInt(ddmmyyyyMatch[3], 10);
      } else {
        return { valid: false, error: "Please enter a valid date of birth in format YYYY-MM-DD or DD/MM/YYYY." };
      }

      const currentYear = new Date().getFullYear();
      if (year > currentYear) {
        return { valid: false, error: "Date of birth cannot be in the future. Please enter a valid date." };
      }

      if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1940) {
        return { valid: false, error: "Date of birth is invalid or out of range. Please enter a valid date." };
      }

      const formattedMonth = month.toString().padStart(2, "0");
      const formattedDay = day.toString().padStart(2, "0");
      const isoDate = `${year}-${formattedMonth}-${formattedDay}`;

      if (new Date(isoDate) > new Date()) {
        return { valid: false, error: "Date of birth cannot be in the future. Please enter a valid date." };
      }

      return {
        valid: true,
        value: isoDate,
        profileUpdate: { personal: { dateOfBirth: isoDate } },
      };
    },
  },
  {
    id: "gender",
    section: "personal",
    label: "Gender",
    question: "What is your gender?",
    errorMessage: "Please select or type your gender (Male, Female, Other, or Prefer not to say).",
    quickReplies: ["Male", "Female", "Other", "Prefer not to say"],
    getValue: (p) => p.personal.gender,
    validateAndNormalize: (input) => {
      const lower = input.trim().toLowerCase();
      let genderVal: Gender;
      if (lower.includes("male") && !lower.includes("female")) genderVal = "MALE";
      else if (lower.includes("female")) genderVal = "FEMALE";
      else if (lower.includes("other")) genderVal = "OTHER";
      else if (lower.includes("prefer") || lower.includes("say") || lower.includes("skip")) genderVal = "PREFER_NOT_TO_SAY";
      else {
        return { valid: false, error: "Please select or type your gender (Male, Female, Other, or Prefer not to say)." };
      }
      return {
        valid: true,
        value: genderVal,
        profileUpdate: { personal: { gender: genderVal } },
      };
    },
  },
  {
    id: "mobile",
    section: "personal",
    label: "Mobile Number",
    question: "What is your 10-digit mobile number?",
    errorMessage: "Please enter a valid 10-digit Indian mobile number.",
    getValue: (p) => p.personal.mobile,
    validateAndNormalize: (input) => {
      const cleaned = input.replace(/\D/g, "");
      const digits = cleaned.length === 12 && cleaned.startsWith("91") ? cleaned.slice(2) : cleaned;
      if (digits.length !== 10 || !/^[6-9]\d{9}$/.test(digits)) {
        return { valid: false, error: "Please enter a valid 10-digit Indian mobile number (e.g. 9876543210)." };
      }
      const formatted = `+91 ${digits}`;
      return {
        valid: true,
        value: formatted,
        profileUpdate: { personal: { mobile: formatted } },
      };
    },
  },
  {
    id: "email",
    section: "personal",
    label: "Email Address",
    question: "What is your email address?",
    errorMessage: "Please enter a valid email address.",
    getValue: (p) => p.personal.email,
    validateAndNormalize: (input) => {
      const trimmed = input.trim().toLowerCase();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmed)) {
        return { valid: false, error: "Please enter a valid email address (e.g. student@example.com)." };
      }
      return {
        valid: true,
        value: trimmed,
        profileUpdate: { personal: { email: trimmed } },
      };
    },
  },
  {
    id: "state",
    section: "address",
    label: "State",
    question: "Which Indian State or Union Territory do you reside in?",
    errorMessage: "Please select or type a valid Indian State or Union Territory.",
    quickReplies: ["Tamil Nadu", "Maharashtra", "Karnataka", "Delhi", "Kerala", "Uttar Pradesh"],
    getValue: (p) => p.address.state,
    validateAndNormalize: (input) => {
      const trimmed = input.trim().toLowerCase();
      const match = INDIAN_STATES_AND_UTS.find((s) => s.toLowerCase() === trimmed);
      if (!match) {
        const partialMatch = INDIAN_STATES_AND_UTS.find((s) => s.toLowerCase().includes(trimmed));
        if (partialMatch) {
          return {
            valid: true,
            value: partialMatch,
            profileUpdate: { address: { state: partialMatch } },
          };
        }
        return { valid: false, error: "Please select or enter a valid Indian State or Union Territory." };
      }
      return {
        valid: true,
        value: match,
        profileUpdate: { address: { state: match } },
      };
    },
  },
  {
    id: "district",
    section: "address",
    label: "District",
    question: "What is your home district?",
    errorMessage: "Please enter a valid district name.",
    getValue: (p) => p.address.district,
    validateAndNormalize: (input) => {
      const trimmed = input.trim();
      if (trimmed.length < 2) {
        return { valid: false, error: "Please enter a valid district name." };
      }
      return {
        valid: true,
        value: trimmed,
        profileUpdate: { address: { district: trimmed } },
      };
    },
  },
  {
    id: "pincode",
    section: "address",
    label: "PIN Code",
    question: "What is your 6-digit PIN code?",
    errorMessage: "That doesn't look like a valid 6-digit PIN code. Please enter your PIN code again.",
    getValue: (p) => p.address.pincode,
    validateAndNormalize: (input) => {
      const cleaned = input.replace(/\D/g, "");
      if (cleaned.length !== 6) {
        return { valid: false, error: "That doesn't look like a valid 6-digit PIN code. Please enter your PIN code again." };
      }
      return {
        valid: true,
        value: cleaned,
        profileUpdate: { address: { pincode: cleaned } },
      };
    },
  },
  {
    id: "category",
    section: "personal",
    label: "Social Category",
    question: "What is your category?",
    errorMessage: "Please select or type your category (General, OBC, SC, ST, EWS, or Minority).",
    quickReplies: ["General", "OBC", "SC", "ST", "EWS", "Minority"],
    getValue: (p) => p.personal.category,
    validateAndNormalize: (input) => {
      const lower = input.trim().toLowerCase();
      let cat: StudentCategory;
      if (lower.includes("gen")) cat = "GENERAL";
      else if (lower.includes("obc")) cat = "OBC";
      else if (lower.includes("sc")) cat = "SC";
      else if (lower.includes("st")) cat = "ST";
      else if (lower.includes("ews")) cat = "EWS";
      else if (lower.includes("minority")) cat = "MINORITY";
      else {
        return { valid: false, error: "Please select or type your category (General, OBC, SC, ST, EWS, or Minority)." };
      }
      return {
        valid: true,
        value: cat,
        profileUpdate: { personal: { category: cat } },
      };
    },
  },
  {
    id: "disabilityStatus",
    section: "personal",
    label: "Disability Status",
    question: "Do you have any disability?",
    errorMessage: "Please select or type your disability status (None, Locomotor, Visual, Hearing, or Other).",
    quickReplies: ["None", "Locomotor", "Visual", "Hearing", "Other"],
    getValue: (p) => p.personal.disabilityStatus,
    validateAndNormalize: (input) => {
      const lower = input.trim().toLowerCase();
      let status: DisabilityStatus;
      if (lower.includes("no") || lower.includes("none") || lower.includes("nil")) status = "NONE";
      else if (lower.includes("locomotor")) status = "LOCOMOTOR";
      else if (lower.includes("visual") || lower.includes("blind")) status = "VISUAL";
      else if (lower.includes("hearing") || lower.includes("deaf")) status = "HEARING";
      else if (lower.includes("yes") || lower.includes("other")) status = "OTHER";
      else {
        return { valid: false, error: "Please select or type your disability status (None, Locomotor, Visual, Hearing, or Other)." };
      }
      return {
        valid: true,
        value: status,
        profileUpdate: { personal: { disabilityStatus: status } },
      };
    },
  },
  {
    id: "currentEducationLevel",
    section: "academic",
    label: "Current Education Level",
    question: "What is your current level of education?",
    errorMessage: "Please select or enter your level of education.",
    quickReplies: ["Higher Secondary", "Undergraduate", "Post Graduate", "Diploma", "Doctorate"],
    getValue: (p) => p.academic.currentEducationLevel,
    validateAndNormalize: (input) => {
      const trimmed = input.trim();
      if (trimmed.length < 2) {
        return { valid: false, error: "Please enter your current level of education." };
      }
      return {
        valid: true,
        value: trimmed,
        profileUpdate: { academic: { currentEducationLevel: trimmed } },
      };
    },
  },
  {
    id: "institutionName",
    section: "academic",
    label: "Institution Name",
    question: "What is the name of your school, college, or university?",
    errorMessage: "Please enter the full name of your institution.",
    getValue: (p) => p.academic.institutionName,
    validateAndNormalize: (input) => {
      const trimmed = input.trim();
      if (trimmed.length < 2) {
        return { valid: false, error: "Please enter the full name of your institution." };
      }
      return {
        valid: true,
        value: trimmed,
        profileUpdate: { academic: { institutionName: trimmed } },
      };
    },
  },
  {
    id: "courseName",
    section: "academic",
    label: "Course Name",
    question: "What course or branch are you currently pursuing? (e.g. B.Tech Computer Science, B.Sc Chemistry)",
    errorMessage: "Please enter your course name.",
    getValue: (p) => p.academic.courseName,
    validateAndNormalize: (input) => {
      const trimmed = input.trim();
      if (trimmed.length < 2) {
        return { valid: false, error: "Please enter your course name." };
      }
      return {
        valid: true,
        value: trimmed,
        profileUpdate: { academic: { courseName: trimmed } },
      };
    },
  },
  {
    id: "yearOfStudy",
    section: "academic",
    label: "Year of Study",
    question: "Which year of study are you in? (e.g. 1, 2, 3, 4)",
    errorMessage: "Please enter a valid numeric year of study (e.g. 1, 2, 3, 4).",
    quickReplies: ["1st Year", "2nd Year", "3rd Year", "4th Year"],
    getValue: (p) => p.academic.yearOfStudy,
    validateAndNormalize: (input) => {
      const match = input.match(/\d+/);
      if (!match) {
        return { valid: false, error: "Please enter a valid numeric year of study (e.g. 1, 2, 3, 4)." };
      }
      const num = parseInt(match[0], 10);
      if (num < 1 || num > 10) {
        return { valid: false, error: "Year of study must be between 1 and 10." };
      }
      return {
        valid: true,
        value: num,
        profileUpdate: { academic: { yearOfStudy: num } },
      };
    },
  },
  {
    id: "previousPercentage",
    section: "academic",
    label: "Previous Marks Percentage",
    question: "What was your percentage in your previous qualifying examination? (0 - 100%)",
    errorMessage: "Please enter a valid percentage between 0 and 100.",
    getValue: (p) => p.academic.previousPercentage,
    validateAndNormalize: (input) => {
      const cleaned = input.replace(/[^\d.]/g, "");
      const num = parseFloat(cleaned);
      if (isNaN(num) || num < 0 || num > 100) {
        return { valid: false, error: "Please enter a valid percentage between 0 and 100 (e.g. 85.5)." };
      }
      return {
        valid: true,
        value: num,
        profileUpdate: { academic: { previousPercentage: num } },
      };
    },
  },
  {
    id: "annualFamilyIncome",
    section: "income",
    label: "Annual Family Income",
    question: "What is your total annual family income in INR (₹)?",
    errorMessage: "Please enter a valid annual family income in INR.",
    quickReplies: ["₹1,50,000", "₹2,50,000", "₹5,00,000"],
    getValue: (p) => p.income.annualFamilyIncome,
    validateAndNormalize: (input) => {
      const trimmed = input.trim().toLowerCase();
      let num: number;

      if (trimmed.startsWith("-") || input.includes("-")) {
        return { valid: false, error: "Annual family income cannot be negative." };
      }

      if (trimmed.includes("lakh") || trimmed.includes("lac")) {
        const valMatch = trimmed.match(/[\d.]+/);
        if (valMatch) {
          num = parseFloat(valMatch[0]) * 100000;
        } else {
          return { valid: false, error: "Please enter a valid annual family income in INR." };
        }
      } else {
        const cleaned = input.replace(/[^\d.]/g, "");
        num = parseFloat(cleaned);
      }

      if (isNaN(num) || num < 0) {
        return { valid: false, error: "Please enter a valid positive annual family income." };
      }

      return {
        valid: true,
        value: num,
        profileUpdate: { income: { annualFamilyIncome: num } },
      };
    },
  },
];
