"use client";

import { Progress } from "@/components/ui/progress";
import { ANALYSIS_STAGES } from "@/lib/constants";
import type { AnalysisProgress as AnalysisProgressType } from "@/types/analysis";
import { Loader2 } from "lucide-react";

interface UploadProgressProps {
  progress: AnalysisProgressType | null;
  fileName: string;
}

export function UploadProgress({ progress, fileName }: UploadProgressProps) {
  const stage = progress?.stage || "uploading";
  const stageInfo = ANALYSIS_STAGES[stage] || ANALYSIS_STAGES.uploading;
  const percentage = Math.round((progress?.progress || stageInfo.progress) * 100);

  return (
    <div className="rounded-xl border bg-card p-8">
      <div className="flex flex-col items-center gap-6">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />

        <div className="w-full max-w-md space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{stageInfo.label}</span>
            <span className="text-muted-foreground">{percentage}%</span>
          </div>
          <Progress value={percentage} className="h-2" />
          <p className="text-center text-xs text-muted-foreground">
            Analyzing {fileName}
          </p>
        </div>
      </div>
    </div>
  );
}
