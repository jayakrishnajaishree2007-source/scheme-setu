"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ANNOUNCEMENTS,
  ApplicationRecord,
  DEMO_APPLICATIONS,
  DEMO_DOCUMENTS,
  DEMO_GRIEVANCES,
  DEMO_NOTIFICATIONS,
  DEMO_PAYMENT_RECORDS,
  DEMO_STUDENT,
  DemoDocument,
  DemoNotification,
  Scheme,
  SCHEMES,
} from "@/lib/portal/data";

const STORAGE_KEY = "nsp-demo-portal-state-v1";

export interface PortalState {
  isAuthenticated: boolean;
  student: typeof DEMO_STUDENT;
  applications: ApplicationRecord[];
  documents: DemoDocument[];
  notifications: DemoNotification[];
  grievances: typeof DEMO_GRIEVANCES;
  payments: typeof DEMO_PAYMENT_RECORDS;
  savedApplicationDraft: SavedApplicationDraft | null;
}

export interface SavedApplicationDraft {
  schemeId: string;
  step: number;
  personal: { [k: string]: string };
  academic: { [k: string]: string };
  scheme: { [k: string]: string };
  bank: { [k: string]: string };
  documents: { id: string; name: string; status: string; fileName: string }[];
  declaration: boolean;
  lastSaved: string;
}

export interface PortalContextType extends PortalState {
  hydrated: boolean;
  login: (studentId: string, password: string) => boolean;
  logout: () => void;
  setStudent: (s: Partial<PortalState["student"]>) => void;
  updateProfileCompletion: (n: number) => void;
  addApplication: (a: ApplicationRecord) => void;
  addDocument: (doc: DemoDocument) => void;
  updateDocument: (id: string, updates: Partial<DemoDocument>) => void;
  removeDocument: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addGrievance: (g: (typeof DEMO_GRIEVANCES)[number]) => void;
  saveApplicationDraft: (d: SavedApplicationDraft) => void;
  clearApplicationDraft: () => void;
  resetPortal: () => void;
}

const initialState: PortalState = {
  isAuthenticated: false,
  student: DEMO_STUDENT,
  applications: DEMO_APPLICATIONS,
  documents: DEMO_DOCUMENTS,
  notifications: DEMO_NOTIFICATIONS,
  grievances: DEMO_GRIEVANCES,
  payments: DEMO_PAYMENT_RECORDS,
  savedApplicationDraft: null,
};

const PortalContext = createContext<PortalContextType | null>(null);

function loadState(): PortalState {
  if (typeof window === "undefined") return initialState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw) as Partial<PortalState>;
    return { ...initialState, ...parsed };
  } catch {
    return initialState;
  }
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PortalState>(initialState);
  const [hydrated, setHydrated] = useState(false);

  // Load on mount
  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  // Persist on change
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state, hydrated]);

  const login = useCallback((studentId: string, password: string) => {
    if (studentId.trim() === "DEMO20260001" && password === "Student@123") {
      setState((s) => ({ ...s, isAuthenticated: true }));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setState((s) => ({ ...s, isAuthenticated: false }));
  }, []);

  const setStudent = useCallback((u: Partial<PortalState["student"]>) => {
    setState((s) => ({ ...s, student: { ...s.student, ...u } }));
  }, []);

  const updateProfileCompletion = useCallback((n: number) => {
    setState((s) => ({ ...s, student: { ...s.student, profileCompletion: n } }));
  }, []);

  const addApplication = useCallback((a: ApplicationRecord) => {
    setState((s) => ({ ...s, applications: [a, ...s.applications] }));
  }, []);

  const addDocument = useCallback((doc: DemoDocument) => {
    setState((s) => {
      const existing = s.documents.findIndex((d) => d.id === doc.id);
      if (existing >= 0) {
        const next = [...s.documents];
        next[existing] = doc;
        return { ...s, documents: next };
      }
      return { ...s, documents: [doc, ...s.documents] };
    });
  }, []);

  const updateDocument = useCallback(
    (id: string, updates: Partial<DemoDocument>) => {
      setState((s) => ({
        ...s,
        documents: s.documents.map((d) =>
          d.id === id ? { ...d, ...updates } : d,
        ),
      }));
    },
    [],
  );

  const removeDocument = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      documents: s.documents.filter((d) => d.id !== id),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const addGrievance = useCallback(
    (g: (typeof DEMO_GRIEVANCES)[number]) => {
      setState((s) => ({ ...s, grievances: [g, ...s.grievances] }));
    },
    [],
  );

  const saveApplicationDraft = useCallback((d: SavedApplicationDraft) => {
    setState((s) => ({ ...s, savedApplicationDraft: d }));
  }, []);

  const clearApplicationDraft = useCallback(() => {
    setState((s) => ({ ...s, savedApplicationDraft: null }));
  }, []);

  const resetPortal = useCallback(() => {
    setState(initialState);
  }, []);

  const value = useMemo<PortalContextType>(
    () => ({
      ...state,
      hydrated,
      login,
      logout,
      setStudent,
      updateProfileCompletion,
      addApplication,
      addDocument,
      updateDocument,
      removeDocument,
      markNotificationRead,
      markAllNotificationsRead,
      addGrievance,
      saveApplicationDraft,
      clearApplicationDraft,
      resetPortal,
    }),
    [
      state,
      hydrated,
      login,
      logout,
      setStudent,
      updateProfileCompletion,
      addApplication,
      addDocument,
      updateDocument,
      removeDocument,
      markNotificationRead,
      markAllNotificationsRead,
      addGrievance,
      saveApplicationDraft,
      clearApplicationDraft,
      resetPortal,
    ],
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortal must be used within PortalProvider");
  return ctx;
}

// Helper: find scheme
export function findScheme(id: string): Scheme | undefined {
  return SCHEMES.find((s) => s.id === id);
}

// Helper: announcements
export { ANNOUNCEMENTS };
