export type TrackingStageStatus = "COMPLETED" | "CURRENT" | "UPCOMING";

export interface TrackingStage {
  id: string;
  title: string;
  description: string;
  status: TrackingStageStatus;
  completedAt?: string;
}

export interface TrackingProgressInfo {
  completedCount: number;
  totalCount: number;
  percentage: number;
  currentStageTitle: string;
  isFinished: boolean;
}

export function getInitialTrackingStages(submittedAtIso?: string): TrackingStage[] {
  const time = submittedAtIso || new Date().toISOString();
  return [
    {
      id: "stage-prep",
      title: "Application Prepared",
      description: "Profile, verified documents, and form fields compiled.",
      status: "COMPLETED",
      completedAt: time,
    },
    {
      id: "stage-submit",
      title: "Mock Submitted",
      description: "Demonstration application submitted to mock portal.",
      status: "COMPLETED",
      completedAt: time,
    },
    {
      id: "stage-inst",
      title: "Institute Verification",
      description: "Mock verification by institution nodal officer.",
      status: "CURRENT",
    },
    {
      id: "stage-dist",
      title: "District Verification",
      description: "Mock verification by district welfare officer.",
      status: "UPCOMING",
    },
    {
      id: "stage-state",
      title: "State Verification",
      description: "Mock verification by state department portal.",
      status: "UPCOMING",
    },
    {
      id: "stage-appr",
      title: "Approved",
      description: "Mock scholarship application approved for disbursement.",
      status: "UPCOMING",
    },
    {
      id: "stage-release",
      title: "Scholarship Released",
      description: "Demonstration scholarship lifecycle complete.",
      status: "UPCOMING",
    },
  ];
}

export function advanceDemoTrackingStage(stages: TrackingStage[]): TrackingStage[] {
  const currentIdx = stages.findIndex((s) => s.status === "CURRENT");

  // If already at final stage or none current, no further advancement
  if (currentIdx < 0 || currentIdx >= stages.length - 1) {
    if (currentIdx === stages.length - 1) {
      return stages.map((s, idx) =>
        idx === stages.length - 1 ? { ...s, status: "COMPLETED" as const, completedAt: s.completedAt || new Date().toISOString() } : s
      );
    }
    return stages;
  }

  const now = new Date().toISOString();
  return stages.map((s, idx) => {
    if (idx === currentIdx) {
      return { ...s, status: "COMPLETED" as const, completedAt: now };
    }
    if (idx === currentIdx + 1) {
      return { ...s, status: "CURRENT" as const };
    }
    return s;
  });
}

export function calculateTrackingProgress(stages: TrackingStage[]): TrackingProgressInfo {
  const completedCount = stages.filter((s) => s.status === "COMPLETED").length;
  const totalCount = stages.length;
  const percentage = Math.round((completedCount / totalCount) * 100);

  const currentStage = stages.find((s) => s.status === "CURRENT");
  const isFinished = completedCount === totalCount || (!currentStage && completedCount > 0);

  const currentStageTitle = currentStage
    ? currentStage.title
    : isFinished
    ? "Scholarship Released — Demo Complete"
    : "Not Started";

  return {
    completedCount,
    totalCount,
    percentage,
    currentStageTitle,
    isFinished,
  };
}
