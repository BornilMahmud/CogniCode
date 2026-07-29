"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { AnalysisProgress } from "@/types/analysis";
import { apiClient } from "@/lib/api-client";

interface UseAnalysisStreamOptions {
  analysisId: string;
  enabled?: boolean;
}

export function useAnalysisStream({ analysisId, enabled = true }: UseAnalysisStreamOptions) {
  const [progress, setProgress] = useState<AnalysisProgress | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  const cleanup = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!enabled || !analysisId) return;

    cleanup();

    const eventSource = apiClient.createAnalysisStream(analysisId);
    eventSourceRef.current = eventSource;

    eventSource.addEventListener("progress", (event) => {
      try {
        const data = JSON.parse(event.data) as AnalysisProgress;
        setProgress(data);
      } catch {
        // Ignore parse errors
      }
    });

    eventSource.addEventListener("complete", () => {
      setIsComplete(true);
      cleanup();
    });

    eventSource.addEventListener("error", (event) => {
      let message = "Analysis failed";
      try {
        if (event instanceof MessageEvent) {
          const data = JSON.parse(event.data);
          message = data.message || message;
        }
      } catch {
        // Use default
      }
      setError(message);
      cleanup();
    });

    eventSource.onerror = () => {
      cleanup();
      setIsComplete(true);
    };

    return cleanup;
  }, [analysisId, enabled, cleanup]);

  return { progress, isComplete, error };
}
