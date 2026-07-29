import { SectionCard } from "@/components/shared/section-card";
import { Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { DependencyManifest } from "@/types/analysis";

interface DependencyTableProps {
  dependencies: DependencyManifest[];
}

export function DependencyTable({ dependencies }: DependencyTableProps) {
  const totalDeps = dependencies.reduce((sum, m) => sum + m.dependencies.length, 0);

  return (
    <SectionCard
      title="Dependencies"
      description={`${totalDeps} packages across ${dependencies.length} manifest(s)`}
      icon={<Package className="h-4 w-4" />}
    >
      <div className="space-y-6">
        {dependencies.map((manifest, i) => {
          const runtime = manifest.dependencies.filter((d) => d.type === "runtime");
          const dev = manifest.dependencies.filter((d) => d.type === "development");

          return (
            <div key={i}>
              <div className="mb-3 flex items-center gap-2">
                <code className="text-xs font-mono font-medium">{manifest.source}</code>
                <Badge variant="secondary" className="text-[10px]">
                  {manifest.dependencies.length} packages
                </Badge>
              </div>

              {runtime.length > 0 && (
                <div className="mb-4">
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    Runtime ({runtime.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {runtime.map((dep, j) => (
                      <span
                        key={j}
                        className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px]"
                      >
                        <span className="font-medium">{dep.name}</span>
                        <span className="text-muted-foreground">{dep.version}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {dev.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    Development ({dev.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {dev.map((dep, j) => (
                      <span
                        key={j}
                        className="inline-flex items-center gap-1 rounded-md border border-dashed px-2 py-1 text-[11px] text-muted-foreground"
                      >
                        <span>{dep.name}</span>
                        <span className="opacity-60">{dep.version}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
