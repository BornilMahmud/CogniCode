import { SectionCard } from "@/components/shared/section-card";
import { CodeBlock } from "@/components/shared/code-block";
import { Boxes } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AIArchitectureAnalysis } from "@/types/analysis";

interface ArchitectureViewProps {
  architecture: AIArchitectureAnalysis;
}

export function ArchitectureView({ architecture }: ArchitectureViewProps) {
  return (
    <SectionCard title="Architecture" icon={<Boxes className="h-4 w-4" />}>
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {architecture.pattern}
          </Badge>
        </div>

        <p className="text-sm leading-relaxed">{architecture.description}</p>

        {architecture.layers.length > 0 && (
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Architectural Layers
            </p>
            <div className="space-y-3">
              {architecture.layers.map((layer, i) => (
                <div key={i} className="rounded-lg border p-4">
                  <h4 className="mb-1 text-sm font-semibold">{layer.name}</h4>
                  <p className="mb-2 text-xs text-muted-foreground">{layer.description}</p>
                  {layer.components.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {layer.components.map((comp, j) => (
                        <code
                          key={j}
                          className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-mono"
                        >
                          {comp}
                        </code>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Data Flow
          </p>
          <p className="text-sm text-muted-foreground">{architecture.dataFlow}</p>
        </div>

        {architecture.diagram && (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Architecture Diagram (Mermaid)
            </p>
            <CodeBlock code={architecture.diagram} maxHeight="300px" />
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {architecture.strengths.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-green-600 dark:text-green-400">
                Strengths
              </p>
              <ul className="space-y-1">
                {architecture.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-500" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {architecture.concerns.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Areas for Improvement
              </p>
              <ul className="space-y-1">
                {architecture.concerns.map((c, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </SectionCard>
  );
}
