import type { AnalysisReport, AnalysisProgress } from "./analysis";

export interface ApiResponse<T> {
  data: T;
  meta: {
    timestamp: string;
    requestId?: string;
  };
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    timestamp: string;
  };
}

export interface UploadResponse {
  id: string;
  status: "processing";
}

export type AnalysisResponse = AnalysisReport;

export interface AnalysisHistoryItem {
  id: string;
  fileName: string;
  projectName: string;
  status: "pending" | "processing" | "completed" | "failed";
  createdAt: string;
  durationMs?: number;
  languageCount: number;
  primaryLanguage?: string;
  fileCount: number;
}

export interface HealthResponse {
  status: "healthy" | "degraded" | "unhealthy";
  version: string;
  uptime: number;
  checks: {
    database: "ok" | "error";
    ai: "ok" | "error" | "unchecked";
    storage: "ok" | "error";
  };
}

export type StreamEvent =
  | { type: "progress"; data: AnalysisProgress }
  | { type: "complete"; data: { analysisId: string } }
  | { type: "error"; data: { message: string } };

export interface ExportOptions {
  format: "markdown";
  includeDiagrams: boolean;
  includeMetrics: boolean;
  includeFileTree: boolean;
}
