"use client";

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import {
  StudentProfile,
  StudentDocument,
  ConversationMessage,
  Scholarship,
  EligibilityResult,
  ScholarshipEligibilityResult,
  ApplicationField,
  ApplicationStatus,
} from "@/types";
import { emptyStudentProfile } from "@/mocks/sampleProfile";
import { ProfileFieldId, PROFILE_FIELDS } from "@/lib/conversation/profileFields";
import { getInitialTurn } from "@/lib/conversation/profileEngine";
import { MockSubmissionData } from "@/lib/submission/mockSubmission";
import {
  TrackingStage,
  getInitialTrackingStages,
  advanceDemoTrackingStage,
} from "@/lib/tracking/mockTracking";
import { initializeDemoApplicationState } from "@/data/demo/demoStudent";

export interface ProfileProgressInfo {
  completedCount: number;
  totalCount: number;
  percentage: number;
}

export interface ApplicationState {
  isDemoMode: boolean;
  studentProfile: StudentProfile;
  activeProfileField: ProfileFieldId | null;
  documents: StudentDocument[];
  conversation: ConversationMessage[];
  selectedScholarship?: Scholarship;
  eligibility?: EligibilityResult;
  eligibilityResults: ScholarshipEligibilityResult[];
  formFields: ApplicationField[];
  applicationStatus: ApplicationStatus;
  mockSubmissionData?: MockSubmissionData;
  trackingStages: TrackingStage[];
  readiness: number;
}

export interface ApplicationContextType extends ApplicationState {
  profileProgress: ProfileProgressInfo;
  initializeDemo: () => void;
  setActiveProfileField: (field: ProfileFieldId | null) => void;
  updateStudentProfile: (updates: Partial<StudentProfile>) => void;
  updatePersonalDetails: (details: Partial<StudentProfile["personal"]>) => void;
  updateAcademicDetails: (details: Partial<StudentProfile["academic"]>) => void;
  updateIncomeDetails: (details: Partial<StudentProfile["income"]>) => void;
  updateAddressDetails: (details: Partial<StudentProfile["address"]>) => void;
  updateBankDetails: (details: Partial<StudentProfile["bank"]>) => void;
  addDocument: (doc: StudentDocument) => void;
  updateDocument: (id: string, updates: Partial<StudentDocument>) => void;
  removeDocument: (id: string) => void;
  addMessage: (msg: ConversationMessage) => void;
  selectScholarship: (scholarship?: Scholarship) => void;
  setEligibility: (result?: EligibilityResult) => void;
  setEligibilityResults: (results: ScholarshipEligibilityResult[]) => void;
  setFormFields: (fields: ApplicationField[]) => void;
  setApplicationStatus: (status: ApplicationStatus) => void;
  setMockSubmissionData: (data?: MockSubmissionData) => void;
  advanceTrackingStage: () => void;
  setReadiness: (readiness: number) => void;
  resetApplication: () => void;
}

const initialEngineTurn = getInitialTurn(emptyStudentProfile);

const initialApplicationState: ApplicationState = {
  isDemoMode: false,
  studentProfile: emptyStudentProfile,
  activeProfileField: initialEngineTurn.activeField,
  documents: [],
  conversation: [
    {
      id: "msg-welcome-1",
      role: "ASSISTANT",
      type: "TEXT",
      content: initialEngineTurn.assistantMessage,
      actions: initialEngineTurn.quickReplies?.map((reply, i) => ({
        id: `action-${i}`,
        label: reply,
        actionType: "CONFIRM_PROFILE",
      })),
      timestamp: new Date().toISOString(),
      status: "DELIVERED",
    },
  ],
  selectedScholarship: undefined,
  eligibility: undefined,
  eligibilityResults: [],
  formFields: [],
  applicationStatus: "DRAFT",
  mockSubmissionData: undefined,
  trackingStages: getInitialTrackingStages(),
  readiness: 0,
};

export function calculateReadinessProgress(state: ApplicationState): number {
  let score = 0;
  const p = state.studentProfile;

  // Personal details (20 points max)
  if (p.personal.fullName) score += 5;
  if (p.personal.dateOfBirth) score += 5;
  if (p.personal.mobile || p.personal.email) score += 5;
  if (p.personal.category) score += 5;

  // Academic details (20 points max)
  if (p.academic.institutionName) score += 10;
  if (p.academic.courseName) score += 5;
  if (p.academic.previousPercentage) score += 5;

  // Income details (15 points max)
  if (p.income.annualFamilyIncome !== undefined) score += 15;

  // Documents (25 points max)
  const verifiedDocs = state.documents.filter((d) => d.status === "VERIFIED").length;
  score += Math.min(25, verifiedDocs * 5);

  // Scholarship Selection (20 points max)
  if (state.selectedScholarship) score += 20;

  return Math.min(100, Math.round(score));
}

export function calculateProfileProgress(profile: StudentProfile): ProfileProgressInfo {
  let completedCount = 0;
  const totalCount = PROFILE_FIELDS.length;

  for (const field of PROFILE_FIELDS) {
    const val = field.getValue(profile);
    if (val !== undefined && val !== null && val !== "") {
      completedCount += 1;
    }
  }

  const percentage = Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percentage };
}

function mergeStudentProfile(
  prev: StudentProfile,
  updates: Partial<StudentProfile>
): StudentProfile {
  return {
    personal: { ...prev.personal, ...(updates.personal || {}) },
    academic: { ...prev.academic, ...(updates.academic || {}) },
    family: { ...prev.family, ...(updates.family || {}) },
    income: { ...prev.income, ...(updates.income || {}) },
    address: { ...prev.address, ...(updates.address || {}) },
    bank: { ...prev.bank, ...(updates.bank || {}) },
    preferences: { ...prev.preferences, ...(updates.preferences || {}) },
  };
}

const ApplicationContext = createContext<ApplicationContextType | undefined>(undefined);

export function ApplicationProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ApplicationState>(initialApplicationState);

  const initializeDemo = useCallback(() => {
    const demoState = initializeDemoApplicationState();
    setState({ ...demoState, isDemoMode: true });
  }, []);

  const setActiveProfileField = useCallback((field: ProfileFieldId | null) => {
    setState((prev) => ({ ...prev, activeProfileField: field }));
  }, []);

  const updateStudentProfile = useCallback((updates: Partial<StudentProfile>) => {
    setState((prev) => {
      const nextProfile = mergeStudentProfile(prev.studentProfile, updates);
      const newState = { ...prev, studentProfile: nextProfile };
      return { ...newState, readiness: calculateReadinessProgress(newState) };
    });
  }, []);

  const updatePersonalDetails = useCallback((details: Partial<StudentProfile["personal"]>) => {
    setState((prev) => {
      const nextProfile = {
        ...prev.studentProfile,
        personal: { ...prev.studentProfile.personal, ...details },
      };
      const newState = { ...prev, studentProfile: nextProfile };
      return { ...newState, readiness: calculateReadinessProgress(newState) };
    });
  }, []);

  const updateAcademicDetails = useCallback((details: Partial<StudentProfile["academic"]>) => {
    setState((prev) => {
      const nextProfile = {
        ...prev.studentProfile,
        academic: { ...prev.studentProfile.academic, ...details },
      };
      const newState = { ...prev, studentProfile: nextProfile };
      return { ...newState, readiness: calculateReadinessProgress(newState) };
    });
  }, []);

  const updateIncomeDetails = useCallback((details: Partial<StudentProfile["income"]>) => {
    setState((prev) => {
      const nextProfile = {
        ...prev.studentProfile,
        income: { ...prev.studentProfile.income, ...details },
      };
      const newState = { ...prev, studentProfile: nextProfile };
      return { ...newState, readiness: calculateReadinessProgress(newState) };
    });
  }, []);

  const updateAddressDetails = useCallback((details: Partial<StudentProfile["address"]>) => {
    setState((prev) => {
      const nextProfile = {
        ...prev.studentProfile,
        address: { ...prev.studentProfile.address, ...details },
      };
      const newState = { ...prev, studentProfile: nextProfile };
      return { ...newState, readiness: calculateReadinessProgress(newState) };
    });
  }, []);

  const updateBankDetails = useCallback((details: Partial<StudentProfile["bank"]>) => {
    setState((prev) => {
      const nextProfile = {
        ...prev.studentProfile,
        bank: { ...prev.studentProfile.bank, ...details },
      };
      const newState = { ...prev, studentProfile: nextProfile };
      return { ...newState, readiness: calculateReadinessProgress(newState) };
    });
  }, []);

  const addDocument = useCallback((doc: StudentDocument) => {
    setState((prev) => {
      const newState = { ...prev, documents: [...prev.documents, doc] };
      return { ...newState, readiness: calculateReadinessProgress(newState) };
    });
  }, []);

  const updateDocument = useCallback((id: string, updates: Partial<StudentDocument>) => {
    setState((prev) => {
      const updatedDocs = prev.documents.map((d) => (d.id === id ? { ...d, ...updates } : d));
      const newState = { ...prev, documents: updatedDocs };
      return { ...newState, readiness: calculateReadinessProgress(newState) };
    });
  }, []);

  const removeDocument = useCallback((id: string) => {
    setState((prev) => {
      const updatedDocs = prev.documents.filter((d) => d.id !== id);
      const newState = { ...prev, documents: updatedDocs };
      return { ...newState, readiness: calculateReadinessProgress(newState) };
    });
  }, []);

  const addMessage = useCallback((msg: ConversationMessage) => {
    setState((prev) => ({
      ...prev,
      conversation: [...prev.conversation, msg],
    }));
  }, []);

  const selectScholarship = useCallback((scholarship?: Scholarship) => {
    setState((prev) => {
      const newState = { ...prev, selectedScholarship: scholarship };
      return { ...newState, readiness: calculateReadinessProgress(newState) };
    });
  }, []);

  const setEligibility = useCallback((result?: EligibilityResult) => {
    setState((prev) => {
      const newState = { ...prev, eligibility: result };
      return { ...newState, readiness: calculateReadinessProgress(newState) };
    });
  }, []);

  const setEligibilityResults = useCallback((results: ScholarshipEligibilityResult[]) => {
    setState((prev) => ({ ...prev, eligibilityResults: results }));
  }, []);

  const setFormFields = useCallback((fields: ApplicationField[]) => {
    setState((prev) => ({ ...prev, formFields: fields }));
  }, []);

  const setApplicationStatus = useCallback((status: ApplicationStatus) => {
    setState((prev) => ({ ...prev, applicationStatus: status }));
  }, []);

  const setMockSubmissionData = useCallback((data?: MockSubmissionData) => {
    setState((prev) => ({
      ...prev,
      mockSubmissionData: data,
      trackingStages: getInitialTrackingStages(data?.submittedAt),
    }));
  }, []);

  const advanceTrackingStage = useCallback(() => {
    setState((prev) => ({
      ...prev,
      trackingStages: advanceDemoTrackingStage(prev.trackingStages),
    }));
  }, []);

  const setReadiness = useCallback((readiness: number) => {
    setState((prev) => ({ ...prev, readiness }));
  }, []);

  const resetApplication = useCallback(() => {
    const freshInitial = getInitialTurn(emptyStudentProfile);
    setState({
      isDemoMode: false,
      studentProfile: emptyStudentProfile,
      activeProfileField: freshInitial.activeField,
      documents: [],
      conversation: [
        {
          id: `msg-welcome-${Date.now()}`,
          role: "ASSISTANT",
          type: "TEXT",
          content: freshInitial.assistantMessage,
          actions: freshInitial.quickReplies?.map((reply, i) => ({
            id: `action-${i}`,
            label: reply,
            actionType: "CONFIRM_PROFILE",
          })),
          timestamp: new Date().toISOString(),
          status: "DELIVERED",
        },
      ],
      selectedScholarship: undefined,
      eligibility: undefined,
      eligibilityResults: [],
      formFields: [],
      applicationStatus: "DRAFT",
      mockSubmissionData: undefined,
      trackingStages: getInitialTrackingStages(),
      readiness: 0,
    });
  }, []);

  const profileProgress = useMemo(
    () => calculateProfileProgress(state.studentProfile),
    [state.studentProfile]
  );

  const value = useMemo(
    () => ({
      ...state,
      profileProgress,
      initializeDemo,
      setActiveProfileField,
      updateStudentProfile,
      updatePersonalDetails,
      updateAcademicDetails,
      updateIncomeDetails,
      updateAddressDetails,
      updateBankDetails,
      addDocument,
      updateDocument,
      removeDocument,
      addMessage,
      selectScholarship,
      setEligibility,
      setEligibilityResults,
      setFormFields,
      setApplicationStatus,
      setMockSubmissionData,
      advanceTrackingStage,
      setReadiness,
      resetApplication,
    }),
    [
      state,
      profileProgress,
      initializeDemo,
      setActiveProfileField,
      updateStudentProfile,
      updatePersonalDetails,
      updateAcademicDetails,
      updateIncomeDetails,
      updateAddressDetails,
      updateBankDetails,
      addDocument,
      updateDocument,
      removeDocument,
      addMessage,
      selectScholarship,
      setEligibility,
      setEligibilityResults,
      setFormFields,
      setApplicationStatus,
      setMockSubmissionData,
      advanceTrackingStage,
      setReadiness,
      resetApplication,
    ]
  );

  return <ApplicationContext.Provider value={value}>{children}</ApplicationContext.Provider>;
}

export function useApplication() {
  const context = useContext(ApplicationContext);
  if (!context) {
    throw new Error("useApplication must be used within an ApplicationProvider");
  }
  return context;
}
