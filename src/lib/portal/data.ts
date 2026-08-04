// Demo data for the NSP-style Scholarship Portal prototype
// All data is fictional. This is an academic demonstration.

export type SchemeType = "Central" | "State" | "UGC/AICTE" | "Institution";
export type ApplicationType = "Fresh" | "Renewal";
export type EducationLevel =
  | "Secondary"
  | "Higher Secondary"
  | "Diploma"
  | "Undergraduate"
  | "Postgraduate"
  | "Doctoral"
  | "Professional";
export type SchemeStatus = "Open" | "Closing Soon" | "Closed";

export interface Scheme {
  id: string;
  schemeCode: string;
  name: string;
  ministry: string;
  type: SchemeType;
  level: EducationLevel;
  category: string[];
  gender: "All" | "Male" | "Female" | "Transgender";
  incomeLimit: number;
  minPercentage: number;
  benefit: string;
  benefitAmount: number;
  openingDate: string;
  closingDate: string;
  defectiveVerificationDeadline: string;
  instituteVerificationDeadline: string;
  objective: string;
  eligibility: string[];
  eligibleCourses: string[];
  ageLimit?: string;
  domicile: string[];
  requiredDocuments: string[];
  selectionProcess: string;
  renewalCriteria: string[];
  terms: string[];
  faq: { q: string; a: string }[];
  guidelines: string;
  status: SchemeStatus;
}

export const SCHEMES: Scheme[] = [
  {
    id: "scs-merit-2026",
    schemeCode: "CSMS-DEMO-2026",
    name: "Central Sector Merit Scholarship — Demo",
    ministry: "Ministry of Education (Academic Demo Division)",
    type: "Central",
    level: "Undergraduate",
    category: ["General", "OBC", "SC", "ST", "EWS"],
    gender: "All",
    incomeLimit: 800000,
    minPercentage: 80,
    benefit: "₹12,000 per annum (demo)",
    benefitAmount: 12000,
    openingDate: "01 Aug 2026",
    closingDate: "31 Oct 2026",
    defectiveVerificationDeadline: "15 Nov 2026",
    instituteVerificationDeadline: "30 Nov 2026",
    objective:
      "To provide financial assistance to meritorious students from low-income families pursuing higher education.",
    eligibility: [
      "Indian citizen (demo)",
      "Class 12 passed with at least 80% marks",
      "Annual family income not exceeding ₹8,00,000",
      "Admitted to a regular, full-time undergraduate course",
    ],
    eligibleCourses: [
      "B.A.",
      "B.Com.",
      "B.Sc.",
      "B.Tech",
      "BBA",
      "BCA",
    ],
    domicile: ["All States and Union Territories (Demo)"],
    requiredDocuments: [
      "Marksheet (Class 12)",
      "Income Certificate",
      "Bonafide Certificate",
      "Bank Passbook Copy (Demo)",
      "Aadhaar (Demo)",
      "Caste Certificate if applicable",
    ],
    selectionProcess:
      "Merit-based selection on Class 12 marks. Tie broken by family income (lower preferred).",
    renewalCriteria: [
      "Promotion to next academic year",
      "Minimum 60% marks in previous year",
      "Re-uploaded income & bonafide certificates",
    ],
    terms: [
      "Student must not be in receipt of any other central scholarship (demo).",
      "False information will lead to cancellation.",
      "Scholarship amount is transferred via demo PFMS only.",
    ],
    faq: [
      {
        q: "Can I apply for more than one central scheme?",
        a: "No, only one central scheme may be availed per academic year (demo).",
      },
      {
        q: "Is there an upper age limit?",
        a: "Yes, candidates must be below 25 years as on the application date (demo).",
      },
    ],
    guidelines: "Refer to the demo scheme guidelines PDF (academic only).",
    status: "Open",
  },
  {
    id: "postmatric-sc-2026",
    schemeCode: "PMS-SC-DEMO-2026",
    name: "Post Matric Scholarship for SC Students — Demo",
    ministry: "Ministry of Social Justice & Empowerment (Demo)",
    type: "Central",
    level: "Higher Secondary",
    category: ["SC"],
    gender: "All",
    incomeLimit: 250000,
    minPercentage: 50,
    benefit: "Up to ₹30,000 per annum (demo)",
    benefitAmount: 30000,
    openingDate: "15 Aug 2026",
    closingDate: "31 Oct 2026",
    defectiveVerificationDeadline: "20 Nov 2026",
    instituteVerificationDeadline: "05 Dec 2026",
    objective:
      "To provide financial assistance to Scheduled Caste students studying at post-matriculation level.",
    eligibility: [
      "Belongs to Scheduled Caste (demo)",
      "Annual family income not exceeding ₹2,50,000",
      "Studying in a recognised institution at post-matric level",
    ],
    eligibleCourses: [
      "Class 11",
      "Class 12",
      "Diploma",
      "Undergraduate",
      "Postgraduate",
    ],
    domicile: ["All States (Demo)"],
    requiredDocuments: [
      "SC Caste Certificate",
      "Income Certificate",
      "Previous Marksheet",
      "Bonafide Certificate",
      "Bank Passbook Copy (Demo)",
    ],
    selectionProcess:
      "Applications verified by institute, then district and department. Final approval by Ministry.",
    renewalCriteria: [
      "Promotion to next class",
      "Minimum 50% marks in previous year",
      "Updated bonafide certificate",
    ],
    terms: [
      "Student should not be receiving any other Post-Matric scholarship (demo).",
      "Institute verification is mandatory.",
    ],
    faq: [
      {
        q: "What is the income limit?",
        a: "₹2,50,000 per annum (demo).",
      },
    ],
    guidelines: "See demo scheme booklet (academic only).",
    status: "Open",
  },
  {
    id: "postmatric-st-2026",
    schemeCode: "PMS-ST-DEMO-2026",
    name: "Post Matric Scholarship for ST Students — Demo",
    ministry: "Ministry of Tribal Affairs (Demo)",
    type: "Central",
    level: "Higher Secondary",
    category: ["ST"],
    gender: "All",
    incomeLimit: 250000,
    minPercentage: 50,
    benefit: "Up to ₹30,000 per annum (demo)",
    benefitAmount: 30000,
    openingDate: "15 Aug 2026",
    closingDate: "31 Oct 2026",
    defectiveVerificationDeadline: "20 Nov 2026",
    instituteVerificationDeadline: "05 Dec 2026",
    objective:
      "To encourage Scheduled Tribe students to pursue higher education by providing financial support.",
    eligibility: [
      "Belongs to Scheduled Tribe (demo)",
      "Family income ≤ ₹2,50,000 per annum",
      "Studying post-matric courses",
    ],
    eligibleCourses: [
      "Class 11",
      "Class 12",
      "Diploma",
      "Undergraduate",
      "Postgraduate",
      "Professional courses",
    ],
    domicile: ["All States (Demo)"],
    requiredDocuments: [
      "ST Caste Certificate",
      "Income Certificate",
      "Previous Marksheet",
      "Bonafide Certificate",
    ],
    selectionProcess:
      "Verification at institute, district, and ministry levels (demo flow).",
    renewalCriteria: [
      "Promoted to next class",
      "Minimum 50% marks",
      "Updated bonafide certificate",
    ],
    terms: ["Not eligible if availing any other post-matric scholarship (demo)."],
    faq: [
      {
        q: "Are professional courses covered?",
        a: "Yes, professional & technical courses are included (demo).",
      },
    ],
    guidelines: "Demo guidelines PDF — academic only.",
    status: "Open",
  },
  {
    id: "postmatric-obc-2026",
    schemeCode: "PMS-OBC-DEMO-2026",
    name: "Post Matric Scholarship for OBC Students — Demo",
    ministry: "Ministry of Social Justice & Empowerment (Demo)",
    type: "Central",
    level: "Higher Secondary",
    category: ["OBC"],
    gender: "All",
    incomeLimit: 200000,
    minPercentage: 50,
    benefit: "Up to ₹20,000 per annum (demo)",
    benefitAmount: 20000,
    openingDate: "15 Aug 2026",
    closingDate: "31 Oct 2026",
    defectiveVerificationDeadline: "20 Nov 2026",
    instituteVerificationDeadline: "05 Dec 2026",
    objective:
      "To promote higher education among OBC students from economically weaker sections.",
    eligibility: [
      "OBC category (non-creamy layer, demo)",
      "Annual income ≤ ₹2,00,000",
      "Studying at recognised institution post Class 10",
    ],
    eligibleCourses: [
      "Class 11",
      "Class 12",
      "Diploma",
      "Undergraduate",
      "Postgraduate",
    ],
    domicile: ["All States (Demo)"],
    requiredDocuments: [
      "OBC Certificate (Non-creamy layer)",
      "Income Certificate",
      "Previous Marksheet",
      "Bonafide Certificate",
    ],
    selectionProcess:
      "Verification by institute, district, and state departments (demo).",
    renewalCriteria: [
      "Promoted to next class",
      "Minimum 50% marks",
      "Re-upload of bonafide certificate",
    ],
    terms: ["Creamy-layer OBCs are not eligible (demo)."],
    faq: [
      {
        q: "What is the non-creamy-layer limit?",
        a: "₹8 lakh per annum (demo).",
      },
    ],
    guidelines: "See demo scheme booklet.",
    status: "Open",
  },
  {
    id: "merit-cum-means-2026",
    schemeCode: "MCMS-DEMO-2026",
    name: "Merit-cum-Means Scholarship — Demo",
    ministry: "Ministry of Minority Affairs (Demo)",
    type: "Central",
    level: "Undergraduate",
    category: ["Minority"],
    gender: "All",
    incomeLimit: 250000,
    minPercentage: 50,
    benefit: "₹20,000 per annum (demo)",
    benefitAmount: 20000,
    openingDate: "01 Sep 2026",
    closingDate: "15 Nov 2026",
    defectiveVerificationDeadline: "30 Nov 2026",
    instituteVerificationDeadline: "15 Dec 2026",
    objective:
      "To support students from minority communities in pursuing professional/technical courses.",
    eligibility: [
      "Belongs to notified minority community (demo)",
      "Family income ≤ ₹2,50,000",
      "Minimum 50% marks in previous qualifying exam",
      "Admitted to professional/technical course",
    ],
    eligibleCourses: [
      "B.Tech",
      "B.Pharm",
      "MBBS",
      "BDS",
      "MBA",
      "MCA",
      "Diploma",
    ],
    domicile: ["All States (Demo)"],
    requiredDocuments: [
      "Minority Certificate (demo)",
      "Income Certificate",
      "Previous Marksheet",
      "Bonafide Certificate",
    ],
    selectionProcess: "Merit + Means based selection (demo).",
    renewalCriteria: [
      "Promotion to next year",
      "Minimum 50% marks",
      "Updated bonafide & income certificate",
    ],
    terms: ["Not applicable with other merit scholarships (demo)."],
    faq: [
      {
        q: "Which courses are covered?",
        a: "Professional & technical courses listed above (demo).",
      },
    ],
    guidelines: "Demo guidelines PDF — academic only.",
    status: "Open",
  },
  {
    id: "tech-edu-2026",
    schemeCode: "TES-DEMO-2026",
    name: "Technical Education Scholarship — Demo",
    ministry: "All India Council for Technical Education (Demo)",
    type: "UGC/AICTE",
    level: "Diploma",
    category: ["General", "OBC", "SC", "ST", "EWS"],
    gender: "All",
    incomeLimit: 300000,
    minPercentage: 60,
    benefit: "₹25,000 per annum (demo)",
    benefitAmount: 25000,
    openingDate: "10 Aug 2026",
    closingDate: "30 Oct 2026",
    defectiveVerificationDeadline: "15 Nov 2026",
    instituteVerificationDeadline: "30 Nov 2026",
    objective:
      "To encourage students to pursue technical/diploma education and reduce financial barriers.",
    eligibility: [
      "Indian citizen (demo)",
      "Family income ≤ ₹3,00,000",
      "Minimum 60% marks in previous qualifying exam",
      "Admitted to AICTE-approved diploma/degree programme",
    ],
    eligibleCourses: [
      "Diploma in Engineering",
      "B.Tech",
      "B.E.",
      "BCA",
      "MCA",
    ],
    domicile: ["All States and UTs (Demo)"],
    requiredDocuments: [
      "Marksheet",
      "Income Certificate",
      "Bonafide Certificate",
      "Bank Passbook (Demo)",
    ],
    selectionProcess: "Merit-cum-means based selection (demo).",
    renewalCriteria: [
      "Promoted to next year",
      "Minimum 60% marks",
      "Updated bonafide certificate",
    ],
    terms: ["Not combined with other central scholarships (demo)."],
    faq: [
      {
        q: "Are private institutes covered?",
        a: "Yes, AICTE-approved institutes (demo).",
      },
    ],
    guidelines: "See demo scheme booklet.",
    status: "Open",
  },
  {
    id: "diploma-merit-2026",
    schemeCode: "DMS-DEMO-2026",
    name: "Diploma Student Merit Scholarship — Demo",
    ministry: "State Skill Development Department (Demo)",
    type: "State",
    level: "Diploma",
    category: ["General", "OBC", "SC", "ST", "EWS"],
    gender: "All",
    incomeLimit: 300000,
    minPercentage: 65,
    benefit: "₹15,000 per annum (demo)",
    benefitAmount: 15000,
    openingDate: "05 Aug 2026",
    closingDate: "20 Oct 2026",
    defectiveVerificationDeadline: "05 Nov 2026",
    instituteVerificationDeadline: "20 Nov 2026",
    objective: "Encouraging polytechnic/diploma students with strong academic record.",
    eligibility: [
      "Admitted to a diploma programme (demo)",
      "Minimum 65% in Class 10",
      "Annual family income ≤ ₹3,00,000",
    ],
    eligibleCourses: [
      "Diploma in Mechanical",
      "Diploma in Computer Science",
      "Diploma in Civil",
      "Diploma in Electrical",
    ],
    domicile: ["Tamil Nadu (Demo)"],
    requiredDocuments: [
      "Class 10 Marksheet",
      "Income Certificate",
      "Bonafide Certificate",
      "Bank Passbook (Demo)",
    ],
    selectionProcess: "Merit list based on Class 10 marks (demo).",
    renewalCriteria: [
      "Promotion to next semester",
      "Minimum 60% marks",
      "Updated bonafide certificate",
    ],
    terms: ["Must be domiciled in the state (demo)."],
    faq: [
      {
        q: "Is lateral entry allowed?",
        a: "Yes, second-year diploma entry is eligible (demo).",
      },
    ],
    guidelines: "See state demo scheme guidelines.",
    status: "Closing Soon",
  },
  {
    id: "women-tech-2026",
    schemeCode: "WTS-DEMO-2026",
    name: "Women in Technology Scholarship — Demo",
    ministry: "Department of Science & Technology (Demo)",
    type: "Central",
    level: "Undergraduate",
    category: ["General", "OBC", "SC", "ST", "EWS"],
    gender: "Female",
    incomeLimit: 600000,
    minPercentage: 70,
    benefit: "₹40,000 per annum (demo)",
    benefitAmount: 40000,
    openingDate: "01 Aug 2026",
    closingDate: "30 Oct 2026",
    defectiveVerificationDeadline: "15 Nov 2026",
    instituteVerificationDeadline: "30 Nov 2026",
    objective:
      "To encourage women to pursue technology/engineering education and reduce gender gap.",
    eligibility: [
      "Female candidate (demo)",
      "Annual family income ≤ ₹6,00,000",
      "Minimum 70% in Class 12",
      "Admitted to technology course",
    ],
    eligibleCourses: [
      "B.Tech",
      "B.E.",
      "BCA",
      "M.Tech",
      "MCA",
      "Integrated M.Sc.",
    ],
    domicile: ["All States and UTs (Demo)"],
    requiredDocuments: [
      "Class 12 Marksheet",
      "Income Certificate",
      "Bonafide Certificate",
      "Bank Passbook (Demo)",
    ],
    selectionProcess: "Merit-cum-means based (demo).",
    renewalCriteria: [
      "Promotion to next year",
      "Minimum 65% marks",
      "Updated bonafide certificate",
    ],
    terms: ["Open to female candidates only (demo)."],
    faq: [
      {
        q: "Are transgender candidates eligible?",
        a: "Refer to latest state-level guidelines (demo).",
      },
    ],
    guidelines: "See demo scheme booklet — academic only.",
    status: "Open",
  },
  {
    id: "pwd-2026",
    schemeCode: "PWD-DEMO-2026",
    name: "Students with Disabilities Scholarship — Demo",
    ministry: "Department of Empowerment of Persons with Disabilities (Demo)",
    type: "Central",
    level: "Higher Secondary",
    category: ["General", "OBC", "SC", "ST", "EWS"],
    gender: "All",
    incomeLimit: 300000,
    minPercentage: 40,
    benefit: "Up to ₹35,000 per annum (demo)",
    benefitAmount: 35000,
    openingDate: "20 Aug 2026",
    closingDate: "15 Nov 2026",
    defectiveVerificationDeadline: "30 Nov 2026",
    instituteVerificationDeadline: "15 Dec 2026",
    objective:
      "To support students with benchmark disabilities in pursuing higher education.",
    eligibility: [
      "Person with 40%+ disability (demo)",
      "Valid disability certificate",
      "Family income ≤ ₹3,00,000",
      "Studying at recognised institution",
    ],
    eligibleCourses: [
      "Class 11",
      "Class 12",
      "Diploma",
      "Undergraduate",
      "Postgraduate",
      "Professional",
    ],
    domicile: ["All States and UTs (Demo)"],
    requiredDocuments: [
      "Disability Certificate",
      "Income Certificate",
      "Previous Marksheet",
      "Bonafide Certificate",
    ],
    selectionProcess:
      "Verification by institute, district, and department (demo).",
    renewalCriteria: [
      "Promoted to next class",
      "Minimum 40% marks",
      "Updated bonafide certificate",
    ],
    terms: ["Disability certificate must be valid (demo)."],
    faq: [
      {
        q: "Are all categories covered?",
        a: "Yes, all categories (Gen/OBC/SC/ST/EWS) (demo).",
      },
    ],
    guidelines: "See demo scheme booklet.",
    status: "Open",
  },
  {
    id: "higher-edu-2026",
    schemeCode: "HES-DEMO-2026",
    name: "Higher Education Support Scheme — Demo",
    ministry: "University Grants Commission (Demo)",
    type: "UGC/AICTE",
    level: "Postgraduate",
    category: ["General", "OBC", "SC", "ST", "EWS"],
    gender: "All",
    incomeLimit: 500000,
    minPercentage: 55,
    benefit: "₹50,000 per annum (demo)",
    benefitAmount: 50000,
    openingDate: "01 Sep 2026",
    closingDate: "30 Nov 2026",
    defectiveVerificationDeadline: "15 Dec 2026",
    instituteVerificationDeadline: "31 Dec 2026",
    objective:
      "To reduce financial barriers for postgraduate students in UGC-recognised universities (demo).",
    eligibility: [
      "Admitted to PG programme in UGC-recognised university (demo)",
      "Family income ≤ ₹5,00,000",
      "Minimum 55% in graduation",
    ],
    eligibleCourses: ["M.A.", "M.Sc.", "M.Com.", "M.Tech", "MBA", "MCA"],
    domicile: ["All States and UTs (Demo)"],
    requiredDocuments: [
      "Graduation Marksheet",
      "Income Certificate",
      "Bonafide Certificate",
      "Bank Passbook (Demo)",
    ],
    selectionProcess: "Merit + Means (demo).",
    renewalCriteria: [
      "Promotion to next year",
      "Minimum 55% marks",
      "Updated bonafide certificate",
    ],
    terms: ["Not combined with other PG scholarships (demo)."],
    faq: [
      {
        q: "Is distance learning covered?",
        a: "No, only regular full-time (demo).",
      },
    ],
    guidelines: "See UGC demo guidelines.",
    status: "Open",
  },
  {
    id: "tn-state-2026",
    schemeCode: "TNS-DEMO-2026",
    name: "Tamil Nadu Student Support Scholarship — Demo",
    ministry: "Tamil Nadu Welfare Department (Demo)",
    type: "State",
    level: "Undergraduate",
    category: ["OBC", "SC", "ST", "BC", "MBC"],
    gender: "All",
    incomeLimit: 200000,
    minPercentage: 60,
    benefit: "₹18,000 per annum (demo)",
    benefitAmount: 18000,
    openingDate: "15 Aug 2026",
    closingDate: "20 Oct 2026",
    defectiveVerificationDeadline: "10 Nov 2026",
    instituteVerificationDeadline: "25 Nov 2026",
    objective:
      "To support socially and economically backward students in Tamil Nadu pursuing higher education (demo).",
    eligibility: [
      "Native of Tamil Nadu (demo)",
      "Belongs to eligible category (OBC/SC/ST/BC/MBC)",
      "Family income ≤ ₹2,00,000",
      "Minimum 60% in previous exam",
    ],
    eligibleCourses: [
      "B.A.",
      "B.Sc.",
      "B.Com.",
      "B.Tech",
      "Diploma",
      "Professional courses",
    ],
    domicile: ["Tamil Nadu (Demo)"],
    requiredDocuments: [
      "Community Certificate",
      "Income Certificate",
      "Nativity Certificate (Demo)",
      "Previous Marksheet",
      "Bonafide Certificate",
    ],
    selectionProcess: "Verification by institute, district, and state (demo).",
    renewalCriteria: [
      "Promoted to next year",
      "Minimum 60% marks",
      "Updated certificates",
    ],
    terms: ["Must be Tamil Nadu native (demo)."],
    faq: [
      {
        q: "Is this for all categories?",
        a: "Eligible categories as above (demo).",
      },
    ],
    guidelines: "See state demo scheme booklet.",
    status: "Open",
  },
  {
    id: "nae-2026",
    schemeCode: "NAE-DEMO-2026",
    name: "National Academic Excellence Scholarship — Demo",
    ministry: "Ministry of Education (Demo)",
    type: "Central",
    level: "Undergraduate",
    category: ["General", "OBC", "SC", "ST", "EWS"],
    gender: "All",
    incomeLimit: 1000000,
    minPercentage: 90,
    benefit: "₹1,00,000 per annum (demo)",
    benefitAmount: 100000,
    openingDate: "01 Aug 2026",
    closingDate: "15 Oct 2026",
    defectiveVerificationDeadline: "30 Oct 2026",
    instituteVerificationDeadline: "15 Nov 2026",
    objective:
      "To recognise and reward academically exceptional students across India (demo).",
    eligibility: [
      "Top 1% in Class 12 board exam (demo)",
      "Admitted to undergraduate course in a top-100 ranked institution (demo)",
      "Annual family income ≤ ₹10,00,000",
    ],
    eligibleCourses: [
      "B.Tech",
      "MBBS",
      "B.A. Hons",
      "B.Sc. Hons",
      "Integrated M.Sc.",
    ],
    domicile: ["All States and UTs (Demo)"],
    requiredDocuments: [
      "Class 12 Marksheet",
      "Income Certificate",
      "Admission Letter",
      "Bonafide Certificate",
    ],
    selectionProcess: "Invitation-based selection (demo).",
    renewalCriteria: [
      "Top 5% of class",
      "Promotion to next year",
      "Updated bonafide certificate",
    ],
    terms: ["Invitation only (demo)."],
    faq: [
      {
        q: "How is the top 1% decided?",
        a: "By board-level percentile (demo).",
      },
    ],
    guidelines: "See national demo scheme booklet.",
    status: "Closed",
  },
];

export function findScheme(id: string): Scheme | undefined {
  return SCHEMES.find((s) => s.id === id);
}

// Demo sample student
export const DEMO_STUDENT = {
  fullName: "Rahul Kumar",
  fatherName: "Suresh Kumar",
  motherName: "Anita Devi",
  dateOfBirth: "2005-08-12",
  gender: "Male",
  mobile: "+91 98XXX-12345",
  email: "rahul.kumar.demo@example.com",
  domicile: "Tamil Nadu",
  category: "OBC",
  disability: "None",
  studentType: "Regular",
  state: "Tamil Nadu",
  district: "Coimbatore",
  address: "12 Demo Nagar, RS Puram",
  pinCode: "641002",
  aadhaarLast4: "1234",
  institution: "Demo Polytechnic College, Coimbatore",
  institutionCode: "DEMO-POLY-CBE-001",
  institutionState: "Tamil Nadu",
  institutionDistrict: "Coimbatore",
  course: "Diploma in Computer Networking",
  branch: "Computer Networking",
  currentYear: "Final Year",
  admissionYear: "2024",
  modeOfStudy: "Regular",
  previousQualification: "Class 10 (SSC)",
  previousPercentage: 78.4,
  rollNumber: "DEMO-2023-78901",
  registrationNumber: "DPNC-2024-0123",
  hostelStatus: "Day Scholar",
  bank: {
    holderName: "Rahul Kumar",
    bankName: "Demo National Bank",
    account: "XXXX1234",
    ifsc: "DEMO0001234",
    type: "Savings",
  },
  academicYear: "2026-27",
  studentId: "DEMO20260001",
  otr: "OTR-DEMO-2026-001234",
  applicationId: "NSP-DEMO-2026-458921",
  profileCompletion: 85,
  income: 240000,
  incomeSource: "Salaried (Parent)",
};

// Demo applications
export interface ApplicationRecord {
  id: string;
  schemeId: string;
  schemeName: string;
  academicYear: string;
  type: "Fresh" | "Renewal";
  submittedOn: string;
  status:
    | "Submitted"
    | "Institute Verification"
    | "District Verification"
    | "Department Verification"
    | "Approved"
    | "Rejected"
    | "Payment Processing"
    | "Payment Credited";
  institute?: string;
  amount?: number;
}

export const DEMO_APPLICATIONS: ApplicationRecord[] = [
  {
    id: "NSP-DEMO-2026-458921",
    schemeId: "tech-edu-2026",
    schemeName: "Technical Education Scholarship — Demo",
    academicYear: "2026-27",
    type: "Fresh",
    submittedOn: "15 Sep 2026",
    status: "Department Verification",
    institute: "Demo Polytechnic College, Coimbatore",
    amount: 25000,
  },
  {
    id: "NSP-DEMO-2025-339201",
    schemeId: "diploma-merit-2026",
    schemeName: "Diploma Student Merit Scholarship — Demo",
    academicYear: "2025-26",
    type: "Renewal",
    submittedOn: "12 Aug 2025",
    status: "Payment Credited",
    institute: "Demo Polytechnic College, Coimbatore",
    amount: 15000,
  },
  {
    id: "NSP-DEMO-2025-100821",
    schemeId: "tn-state-2026",
    schemeName: "Tamil Nadu Student Support Scholarship — Demo",
    academicYear: "2025-26",
    type: "Fresh",
    submittedOn: "10 Sep 2025",
    status: "Approved",
    institute: "Demo Polytechnic College, Coimbatore",
    amount: 18000,
  },
];

export const DEMO_PAYMENT_RECORDS = [
  {
    applicationId: "NSP-DEMO-2025-339201",
    scheme: "Diploma Student Merit Scholarship — Demo",
    sanctionNumber: "DEMO-SAN-2025-39284",
    sanctionDate: "14 Nov 2025",
    approvedAmount: 15000,
    paymentStatus: "Payment Credited",
    bankStatus: "Credited to A/C XXXX1234",
    txnReference: "DEMO-PFMS-938245",
    paymentDate: "22 Nov 2025",
  },
  {
    applicationId: "NSP-DEMO-2025-100821",
    scheme: "Tamil Nadu Student Support Scholarship — Demo",
    sanctionNumber: "DEMO-SAN-2025-41280",
    sanctionDate: "02 Dec 2025",
    approvedAmount: 18000,
    paymentStatus: "Payment Credited",
    bankStatus: "Credited to A/C XXXX1234",
    txnReference: "DEMO-PFMS-941120",
    paymentDate: "11 Dec 2025",
  },
];

export interface DemoDocument {
  id: string;
  name: string;
  type: string;
  fileName: string;
  uploadedOn: string;
  status: "Verified" | "Pending" | "Rejected" | "Expired";
  number?: string;
}

export const DEMO_DOCUMENTS: DemoDocument[] = [
  {
    id: "doc-1",
    name: "Student Photograph",
    type: "PHOTOGRAPH",
    fileName: "rahul_kumar_photo.jpg",
    uploadedOn: "10 Aug 2026",
    status: "Verified",
  },
  {
    id: "doc-2",
    name: "Bonafide Certificate",
    type: "BONAFIDE",
    fileName: "bonafide_demo_2026.pdf",
    uploadedOn: "12 Aug 2026",
    status: "Verified",
    number: "DPC-2026-0988",
  },
  {
    id: "doc-3",
    name: "Income Certificate",
    type: "INCOME",
    fileName: "income_certificate_demo.pdf",
    uploadedOn: "14 Aug 2026",
    status: "Pending",
    number: "TN-INC-2026-77889",
  },
  {
    id: "doc-4",
    name: "Community Certificate",
    type: "COMMUNITY",
    fileName: "obc_certificate_demo.pdf",
    uploadedOn: "15 Aug 2026",
    status: "Verified",
    number: "TN-OBC-2024-33221",
  },
  {
    id: "doc-5",
    name: "Previous Marksheet (Class 10)",
    type: "MARKSHEET",
    fileName: "class10_marksheet_demo.pdf",
    uploadedOn: "12 Aug 2026",
    status: "Verified",
  },
  {
    id: "doc-6",
    name: "Current Institution ID",
    type: "INSTITUTION_ID",
    fileName: "id_card_demo.jpg",
    uploadedOn: "11 Aug 2026",
    status: "Verified",
    number: "DPNC-2024-0123",
  },
  {
    id: "doc-7",
    name: "Bank Passbook Copy",
    type: "BANK_PASSBOOK",
    fileName: "passbook_demo.jpg",
    uploadedOn: "14 Aug 2026",
    status: "Verified",
  },
  {
    id: "doc-8",
    name: "Domicile Certificate",
    type: "DOMICILE",
    fileName: "domicile_demo.pdf",
    uploadedOn: "13 Aug 2026",
    status: "Verified",
    number: "TN-DOM-2024-1234",
  },
];

export interface DemoNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "info" | "success" | "warning" | "error";
}

export const DEMO_NOTIFICATIONS: DemoNotification[] = [
  {
    id: "n-1",
    title: "Application successfully submitted",
    message:
      "Your application NSP-DEMO-2026-458921 for Technical Education Scholarship has been submitted.",
    time: "15 Sep 2026, 10:24 AM",
    read: false,
    type: "success",
  },
  {
    id: "n-2",
    title: "Institute verification completed",
    message:
      "Demo Polytechnic College, Coimbatore has verified your application.",
    time: "20 Sep 2026, 04:18 PM",
    read: false,
    type: "info",
  },
  {
    id: "n-3",
    title: "Income certificate pending",
    message:
      "Your income certificate is pending verification. Re-upload with clear scan if rejected.",
    time: "22 Sep 2026, 11:02 AM",
    read: false,
    type: "warning",
  },
  {
    id: "n-4",
    title: "Scholarship approved",
    message:
      "Your Diploma Student Merit Scholarship application has been approved for ₹15,000.",
    time: "14 Nov 2025, 09:00 AM",
    read: true,
    type: "success",
  },
  {
    id: "n-5",
    title: "Payment processing initiated",
    message:
      "Payment of ₹15,000 has been processed via Demo PFMS.",
    time: "22 Nov 2025, 03:45 PM",
    read: true,
    type: "info",
  },
  {
    id: "n-6",
    title: "Scheme closing date approaching",
    message:
      "Diploma Student Merit Scholarship closes on 20 Oct 2026.",
    time: "16 Oct 2026, 09:00 AM",
    read: true,
    type: "warning",
  },
  {
    id: "n-7",
    title: "Document re-upload required",
    message:
      "Income certificate was rejected due to unclear scan. Please re-upload.",
    time: "21 Sep 2026, 05:30 PM",
    read: true,
    type: "error",
  },
  {
    id: "n-8",
    title: "Grievance resolved",
    message:
      "Grievance GRV-DEMO-2026-1028 has been resolved by the department.",
    time: "02 Oct 2026, 12:15 PM",
    read: true,
    type: "success",
  },
];

export const DEMO_GRIEVANCES = [
  {
    id: "GRV-DEMO-2026-1028",
    category: "Document Verification",
    subject: "Income certificate not visible in verification window",
    description:
      "I uploaded the income certificate on 14 Aug 2026 but it is still showing as pending. Please verify.",
    applicationId: "NSP-DEMO-2026-458921",
    submittedOn: "25 Sep 2026",
    status: "Resolved",
  },
];

export const ANNOUNCEMENTS = [
  "Applications for Academic Year 2026–27 are now open.",
  "Students are advised to complete their profiles before applying.",
  "Demo scholarship applications close on 31 October 2026.",
  "Renewal window for AY 2025-26 has been extended till 30 November 2026 (Demo).",
];

export const FAQ_CATEGORIES: {
  cat: string;
  faqs: { q: string; a: string }[];
}[] = [
  {
    cat: "Registration",
    faqs: [
      {
        q: "How do I register on the demo portal?",
        a: "Click on 'New Student Registration' on the home page, complete the four steps, and an OTR will be generated.",
      },
      {
        q: "What is OTR?",
        a: "OTR (One Time Registration) is a unique ID that you use to apply for all scholarships in subsequent years (demo).",
      },
      {
        q: "Can I have more than one OTR?",
        a: "No. Each student is allowed only one OTR (demo).",
      },
    ],
  },
  {
    cat: "Login",
    faqs: [
      {
        q: "What are the demo credentials?",
        a: "Student ID: DEMO20260001 | Password: Student@123",
      },
      {
        q: "I forgot my password. What do I do?",
        a: "Click 'Forgot Password' on the login page and follow the demo flow.",
      },
    ],
  },
  {
    cat: "Scholarship Schemes",
    faqs: [
      {
        q: "How many schemes can I apply to?",
        a: "You may apply to any number of eligible schemes, but only one central scheme can be active at a time (demo).",
      },
      {
        q: "How do I know which scheme fits me?",
        a: "Use the 'Check Eligibility' tool from the dashboard.",
      },
    ],
  },
  {
    cat: "Eligibility",
    faqs: [
      {
        q: "What documents are required for eligibility check?",
        a: "Profile details are sufficient. You may be asked for additional clarifications (demo).",
      },
    ],
  },
  {
    cat: "Applications",
    faqs: [
      {
        q: "Can I edit a submitted application?",
        a: "No, but the institute can mark it as 'Defective' and ask you to re-upload (demo).",
      },
      {
        q: "What is a Defective Application?",
        a: "An application flagged by the institute for missing or wrong information (demo).",
      },
    ],
  },
  {
    cat: "Documents",
    faqs: [
      {
        q: "What file size is allowed?",
        a: "Each file should be ≤ 2 MB. Acceptable formats: PDF, JPG, PNG (demo).",
      },
      {
        q: "Why is my document marked pending?",
        a: "Documents go through institute and department verification (demo).",
      },
    ],
  },
  {
    cat: "Verification",
    faqs: [
      {
        q: "What are the verification levels?",
        a: "Institute → District → Department → Ministry (demo flow).",
      },
    ],
  },
  {
    cat: "Renewal",
    faqs: [
      {
        q: "When can I apply for renewal?",
        a: "After the institute marks promotion and updates the bonafide certificate (demo).",
      },
    ],
  },
  {
    cat: "Payments",
    faqs: [
      {
        q: "How is the scholarship amount disbursed?",
        a: "Via demo PFMS to your bank account linked with Aadhaar (demo).",
      },
      {
        q: "Where can I see my payment?",
        a: "On the 'Payment Status' page in your student dashboard.",
      },
    ],
  },
  {
    cat: "Grievances",
    faqs: [
      {
        q: "How do I raise a grievance?",
        a: "Go to 'Grievance' from the sidebar and submit your issue with application ID (demo).",
      },
    ],
  },
];
