import { SectionCard } from "@/components/shared/section-card";
import { Cpu } from "lucide-react";
import type { TechStackItem } from "@/types/analysis";

interface TechStackTableProps {
  techStack: TechStackItem[];
}

const CATEGORY_ORDER = [
  "language",
  "framework",
  "library",
  "database",
  "css",
  "testing",
  "build-tool",
  "devops",
  "utility",
];

const CATEGORY_LABELS: Record<string, string> = {
  language: "Languages",
  framework: "Frameworks",
  library: "Libraries",
  database: "Database",
  css: "Styling",
  testing: "Testing",
  "build-tool": "Build Tools",
  devops: "DevOps",
  utility: "Utilities",
};

export function TechStackTable({ techStack }: TechStackTableProps) {
  const grouped = new Map<string, TechStackItem[]>();

  for (const item of techStack) {
    const key = item.category;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(item);
  }

  const sortedCategories = CATEGORY_ORDER.filter((cat) => grouped.has(cat));

  return (
    <SectionCard
      title="Technology Stack"
      description={`${techStack.length} technologies identified`}
      icon={<Cpu className="h-4 w-4" />}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sortedCategories.map((category) => {
          const items = grouped.get(category)!;
          return (
            <div key={category} className="rounded-lg border p-4">
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {CATEGORY_LABELS[category] || category}
              </p>
              <div className="space-y-1.5">
                {items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="font-medium">{item.name}</span>
                    {item.version && (
                      <span className="text-xs text-muted-foreground">{item.version}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
