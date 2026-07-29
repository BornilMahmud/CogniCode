import { SectionCard } from "@/components/shared/section-card";
import { Component } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AIComponentBreakdown } from "@/types/analysis";

interface ComponentListProps {
  components: AIComponentBreakdown;
}

const TYPE_COLORS: Record<string, string> = {
  service: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  controller: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  model: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  view: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  utility: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  config: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  middleware: "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300",
  other: "bg-zinc-100 text-zinc-800 dark:bg-zinc-900/30 dark:text-zinc-300",
};

export function ComponentList({ components }: ComponentListProps) {
  return (
    <SectionCard
      title="Components"
      description={`${components.components.length} components identified`}
      icon={<Component className="h-4 w-4" />}
    >
      <div className="space-y-3">
        {components.components.map((comp, i) => (
          <div key={i} className="rounded-lg border p-4 transition-colors hover:bg-muted/30">
            <div className="mb-1 flex items-center gap-2">
              <h4 className="text-sm font-semibold">{comp.name}</h4>
              <span
                className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-medium ${TYPE_COLORS[comp.type] || TYPE_COLORS.other}`}
              >
                {comp.type}
              </span>
            </div>
            <code className="text-[11px] text-muted-foreground font-mono">{comp.path}</code>
            <p className="mt-2 text-sm text-muted-foreground">{comp.responsibility}</p>
            {comp.dependencies.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {comp.dependencies.map((dep, j) => (
                  <Badge key={j} variant="outline" className="text-[10px]">
                    {dep}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
