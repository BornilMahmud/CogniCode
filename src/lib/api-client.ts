import type {
  ApiResponse,
  ApiError,
  PaginatedResponse,
  UploadResponse,
  AnalysisResponse,
  AnalysisHistoryItem,
  HealthResponse,
} from "@/types/api";
import { getAuthService } from "@/lib/auth-service";

const BASE_URL = typeof window !== "undefined" ? "" : (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");

class ApiClientError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${path}`;

  // Get user ID from Firebase Auth
  const authService = getAuthService();
  const currentUser = authService.getCurrentUser();
  const headers = {
    ...options?.headers,
  } as Record<string, string>;

  // Add user ID header if authenticated
  if (currentUser) {
    headers["x-user-id"] = currentUser.uid;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiError | null;
    throw new ApiClientError(
      body?.error?.code || "UNKNOWN_ERROR",
      body?.error?.message || `Request failed with status ${response.status}`,
      response.status,
      body?.error?.details
    );
  }

  if (response.headers.get("content-type")?.includes("text/")) {
    return (await response.text()) as unknown as T;
  }

  return response.json();
}

export const apiClient = {
  async uploadRepository(file: File): Promise<ApiResponse<UploadResponse>> {
    const formData = new FormData();
    formData.append("file", file);

    return request<ApiResponse<UploadResponse>>("/api/upload", {
      method: "POST",
      body: formData,
    });
  },

  async getAnalysis(id: string): Promise<ApiResponse<AnalysisResponse>> {
    return request<ApiResponse<AnalysisResponse>>(`/api/analysis/${id}`);
  },

  async getAnalysisHistory(
    page = 1,
    limit = 10
  ): Promise<PaginatedResponse<AnalysisHistoryItem>> {
    return request<PaginatedResponse<AnalysisHistoryItem>>(
      `/api/analysis/history?page=${page}&limit=${limit}`
    );
  },

  async deleteAnalysis(id: string): Promise<ApiResponse<{ success: boolean }>> {
    return request<ApiResponse<{ success: boolean }>>(`/api/analysis/${id}`, {
      method: "DELETE",
    });
  },

  async exportMarkdown(id: string): Promise<string> {
    return request<string>(`/api/export/${id}/markdown`);
  },

  async getHealth(): Promise<ApiResponse<HealthResponse>> {
    return request<ApiResponse<HealthResponse>>("/api/health");
  },

  createAnalysisStream(id: string): EventSource {
    // Get user ID from Firebase Auth for EventSource query param
    const authService = getAuthService();
    const currentUser = authService.getCurrentUser();
    const userId = currentUser?.uid || "";
    return new EventSource(`/api/analysis/${id}/stream?userId=${encodeURIComponent(userId)}`);
  },
};

export { ApiClientError };
