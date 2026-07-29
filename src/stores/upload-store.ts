import { create } from "zustand";
import type { AnalysisProgress, AnalysisStage } from "@/types/analysis";

interface UploadState {
  status: "idle" | "uploading" | "analyzing" | "complete" | "error";
  fileName: string;
  analysisId: string | null;
  progress: AnalysisProgress | null;
  errorMessage: string;

  setUploading: (fileName: string) => void;
  setAnalyzing: (analysisId: string) => void;
  setProgress: (progress: AnalysisProgress) => void;
  setComplete: () => void;
  setError: (message: string) => void;
  reset: () => void;
}

const initialState = {
  status: "idle" as const,
  fileName: "",
  analysisId: null,
  progress: null,
  errorMessage: "",
};

export const useUploadStore = create<UploadState>((set) => ({
  ...initialState,

  setUploading: (fileName: string) =>
    set({
      status: "uploading",
      fileName,
      analysisId: null,
      progress: { stage: "uploading" as AnalysisStage, progress: 0.05, message: "Uploading..." },
      errorMessage: "",
    }),

  setAnalyzing: (analysisId: string) =>
    set({
      status: "analyzing",
      analysisId,
      progress: { stage: "extracting" as AnalysisStage, progress: 0.1, message: "Starting analysis..." },
    }),

  setProgress: (progress: AnalysisProgress) =>
    set({ progress }),

  setComplete: () =>
    set({
      status: "complete",
      progress: { stage: "complete" as AnalysisStage, progress: 1, message: "Analysis complete" },
    }),

  setError: (message: string) =>
    set({
      status: "error",
      errorMessage: message,
    }),

  reset: () => set(initialState),
}));
