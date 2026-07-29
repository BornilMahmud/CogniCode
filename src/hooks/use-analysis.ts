"use client";

import useSWR from "swr";
import { apiClient } from "@/lib/api-client";
import type { AnalysisReport } from "@/types/analysis";

export function useAnalysis(id: string | null) {
  const { data, error, isLoading, mutate } = useSWR<AnalysisReport | null>(
    id ? `/api/analysis/${id}` : null,
    async () => {
      if (!id) return null;
      const response = await apiClient.getAnalysis(id);
      return response.data;
    },
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    }
  );

  return {
    report: data ?? null,
    isLoading,
    error: error ? (error instanceof Error ? error.message : "Failed to load analysis") : null,
    refresh: mutate,
  };
}
