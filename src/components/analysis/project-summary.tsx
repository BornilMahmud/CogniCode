import { SectionCard } from "@/components/shared/section-card";
import { FileText } from "lucide-react";
import type { AIProjectSummary } from "@/types/analysis";

interface ProjectSummaryProps {
  summary: AIProjectSummary;
}

export function ProjectSummary({ summary }: ProjectSummaryProps) {
  return (
    <SectionCard title="Project Summary" icon={<FileText className="h-4 w-4" />}>
      <div className="space-y-4">
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <p className="leading-relaxed text-foreground">{summary.overview}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border bg-muted/30 p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Purpose
            </p>
            <p className="text-sm">{summary.purpose}</p>
          </div>
          <div className="rounded-lg border bg-muted/30 p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Target Users
            </p>
            <p className="text-sm">{summary.targetUsers}</p>
          </div>
        </div>

        {summary.keyFeatures.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Key Features
            </p>
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {summary.keyFeatures.map((feature, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </SectionCard>
  );
}
