"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { UploadZone } from "@/components/upload/upload-zone";
import { UploadProgress } from "@/components/upload/upload-progress";
import { ErrorState } from "@/components/shared/error-state";
import { useUpload } from "@/hooks/use-upload";
import { useAuth } from "@/contexts/auth-context";
import { Code2, FileSearch, Zap, Download } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { state, progress, fileName, errorMessage, upload, reset, isUploading } =
    useUpload();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="inline-block">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-700 border-t-primary" />
            </div>
            <p className="mt-4 text-muted-foreground">Loading...</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  if (!user) {
    return null; // Will redirect via useEffect
  }

  return (
    <PageContainer>
      <div className="mx-auto max-w-2xl">
        <div className="mb-10 text-center">
          <h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Understand any codebase
            <br />
            <span className="text-muted-foreground">in minutes, not hours</span>
          </h1>
          <p className="text-base text-muted-foreground">
            Upload a repository and get instant architecture analysis, documentation,
            dependency graphs, and engineering insights.
          </p>
        </div>

        {state === "error" ? (
          <ErrorState message={errorMessage} onRetry={reset} />
        ) : isUploading ? (
          <UploadProgress progress={progress} fileName={fileName} />
        ) : (
          <UploadZone onFileSelected={upload} isUploading={isUploading} />
        )}

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            icon={<Code2 className="h-5 w-5" />}
            title="Upload"
            description="Drop a ZIP of any software project"
          />
          <FeatureCard
            icon={<FileSearch className="h-5 w-5" />}
            title="Analyze"
            description="AI-powered architecture and code understanding"
          />
          <FeatureCard
            icon={<Zap className="h-5 w-5" />}
            title="Understand"
            description="Components, dependencies, and tech stack"
          />
          <FeatureCard
            icon={<Download className="h-5 w-5" />}
            title="Export"
            description="Professional Markdown documentation"
          />
        </div>
      </div>
    </PageContainer>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border bg-card p-4 text-center">
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="mb-1 text-sm font-semibold">{title}</h3>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  );
}
