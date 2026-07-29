import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Clock, FileCode2, Layers } from "lucide-react";
import { formatDuration, formatBytes, formatNumber } from "@/lib/utils";
import type { AnalysisReport } from "@/types/analysis";

interface AnalysisHeaderProps {
  report: AnalysisReport;
  onExport: () => void;
}

export function AnalysisHeader({ report, onExport }: AnalysisHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">{report.projectName}</h1>
          <Badge variant={report.status === "completed" ? "default" : "secondary"}>
            {report.status}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          {report.durationMs && (
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(report.durationMs)}
            </span>
          )}
          <span className="flex items-center gap-1">
            <FileCode2 className="h-3.5 w-3.5" />
            {formatNumber(report.metrics.totalFiles)} files
          </span>
          <span className="flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" />
            {formatNumber(report.metrics.totalLines)} lines
          </span>
          <span>{formatBytes(report.fileSize)}</span>
        </div>
      </div>

      <Button onClick={onExport} size="sm" className="shrink-0">
        <Download className="mr-1.5 h-4 w-4" />
        Export Markdown
      </Button>
    </div>
  );
}
