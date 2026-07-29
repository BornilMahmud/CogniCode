"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import type { AnalysisProgress } from "@/types/analysis";
import { toast } from "sonner";

type UploadState = "idle" | "uploading" | "analyzing" | "complete" | "error";

export function useUpload() {
  const router = useRouter();
  const [state, setState] = useState<UploadState>("idle");
  const [progress, setProgress] = useState<AnalysisProgress | null>(null);
  const [fileName, setFileName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const eventSourceRef = useRef<EventSource | null>(null);

  const cleanup = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  const upload = useCallback(
    async (file: File) => {
      cleanup();
      setState("uploading");
      setFileName(file.name);
      setErrorMessage("");
      setProgress({ stage: "uploading", progress: 0.05, message: "Uploading..." });

      try {
        const response = await apiClient.uploadRepository(file);
        const analysisId = response.data.id;

        setState("analyzing");
        setProgress({ stage: "extracting", progress: 0.1, message: "Starting analysis..." });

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

        eventSource.addEventListener("complete", (event) => {
          try {
            const data = JSON.parse(event.data) as { analysisId: string };
            setState("complete");
            cleanup();
            router.push(`/analysis/${data.analysisId}`);
          } catch {
            setState("complete");
            cleanup();
            router.push(`/analysis/${analysisId}`);
          }
        });

        eventSource.addEventListener("error", (event) => {
          cleanup();
          let message = "Analysis failed";
          try {
            if (event instanceof MessageEvent) {
              const data = JSON.parse(event.data);
              message = data.message || message;
            }
          } catch {
            // Use default message
          }
          setState("error");
          setErrorMessage(message);
          toast.error(message);
        });

        eventSource.onerror = () => {
          if (state === "analyzing") {
            cleanup();
            setTimeout(() => {
              router.push(`/analysis/${analysisId}`);
            }, 2000);
          }
        };
      } catch (error) {
        cleanup();
        setState("error");
        const message =
          error instanceof Error ? error.message : "Upload failed. Please try again.";
        setErrorMessage(message);
        toast.error(message);
      }
    },
    [cleanup, router, state]
  );

  const reset = useCallback(() => {
    cleanup();
    setState("idle");
    setProgress(null);
    setFileName("");
    setErrorMessage("");
  }, [cleanup]);

  return {
    state,
    progress,
    fileName,
    errorMessage,
    upload,
    reset,
    isUploading: state === "uploading" || state === "analyzing",
  };
}
