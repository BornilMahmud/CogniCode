"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { PageContainer } from "@/components/layout/page-container";
import { AnalysisHeader } from "@/components/analysis/analysis-header";
import { ProjectSummary } from "@/components/analysis/project-summary";
import { ArchitectureView } from "@/components/analysis/architecture-view";
import { ComponentList } from "@/components/analysis/component-list";
import { DependencyTable } from "@/components/analysis/dependency-table";
import { TechStackTable } from "@/components/analysis/tech-stack-table";
import { FileTreeView } from "@/components/analysis/file-tree-view";
import { MetricsOverview } from "@/components/analysis/metrics-overview";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiClient } from "@/lib/api-client";
import type { AnalysisReport } from "@/types/analysis";

interface AnalysisViewProps {
  report: AnalysisReport;
}

export function AnalysisView({ report }: AnalysisViewProps) {
  const handleExport = useCallback(async () => {
    try {
      const markdown = await apiClient.exportMarkdown(report.id);
      const blob = new Blob([markdown], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${report.projectName}-analysis.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Markdown exported successfully");
    } catch {
      toast.error("Failed to export markdown");
    }
  }, [report.id, report.projectName]);

  return (
    <PageContainer>
      <div className="space-y-8">
        <AnalysisHeader report={report} onExport={handleExport} />

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="architecture">Architecture</TabsTrigger>
            <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
            <TabsTrigger value="files">Files</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {report.summary && <ProjectSummary summary={report.summary} />}
            <MetricsOverview metrics={report.metrics} />
            <TechStackTable techStack={report.techStack} />
          </TabsContent>

          <TabsContent value="architecture" className="space-y-6">
            {report.architecture && (
              <ArchitectureView architecture={report.architecture} />
            )}
            {report.components && <ComponentList components={report.components} />}
            {!report.architecture && !report.components && (
              <div className="py-12 text-center text-sm text-muted-foreground">
                Architecture analysis is not available. Configure your ANTHROPIC_API_KEY to
                enable AI-powered analysis.
              </div>
            )}
          </TabsContent>

          <TabsContent value="dependencies" className="space-y-6">
            <DependencyTable dependencies={report.dependencies} />
          </TabsContent>

          <TabsContent value="files" className="space-y-6">
            <FileTreeView fileTree={report.fileTree} />
          </TabsContent>
        </Tabs>
      </div>
    </PageContainer>
  );
}
