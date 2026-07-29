import { SectionCard } from "@/components/shared/section-card";
import { BarChart3 } from "lucide-react";
import { formatBytes, formatNumber } from "@/lib/utils";
import type { ProjectMetrics } from "@/types/analysis";

interface MetricsOverviewProps {
  metrics: ProjectMetrics;
}

export function MetricsOverview({ metrics }: MetricsOverviewProps) {
  return (
    <SectionCard title="Metrics" icon={<BarChart3 className="h-4 w-4" />}>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <MetricCard label="Files" value={formatNumber(metrics.totalFiles)} />
        <MetricCard label="Directories" value={formatNumber(metrics.totalDirectories)} />
        <MetricCard label="Lines of Code" value={formatNumber(metrics.totalLines)} />
        <MetricCard label="Total Size" value={formatBytes(metrics.totalSize)} />
        <MetricCard label="Avg File Size" value={formatBytes(metrics.averageFileSize)} />
        <MetricCard label="Max Depth" value={String(metrics.maxDepth)} />
        <MetricCard
          label="Languages"
          value={String(metrics.languageBreakdown.length)}
        />
        <MetricCard
          label="Largest File"
          value={formatBytes(metrics.maxFileSize)}
          subtitle={metrics.maxFilePath ? metrics.maxFilePath.split("/").pop() : undefined}
        />
      </div>

      {metrics.languageBreakdown.length > 0 && (
        <div className="mt-6">
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Language Distribution
          </p>
          <div className="mb-2 flex h-3 overflow-hidden rounded-full">
            {metrics.languageBreakdown.map((lang, i) => (
              <div
                key={i}
                className="h-full transition-all"
                style={{
                  width: `${Math.max(lang.percentage, 1)}%`,
                  backgroundColor: lang.color,
                }}
                title={`${lang.language}: ${lang.percentage}%`}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            {metrics.languageBreakdown.map((lang, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: lang.color }}
                />
                <span className="font-medium">{lang.language}</span>
                <span className="text-muted-foreground">{lang.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionCard>
  );
}

function MetricCard({
  label,
  value,
  subtitle,
}: {
  label: string;
  value: string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-lg border bg-muted/30 p-3">
      <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-lg font-bold tabular-nums">{value}</p>
      {subtitle && (
        <p className="truncate text-[10px] text-muted-foreground">{subtitle}</p>
      )}
    </div>
  );
}
