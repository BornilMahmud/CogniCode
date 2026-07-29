import Link from "next/link";
import { getAnalysisHistory } from "@/server/db/queries";
import { PageContainer } from "@/components/layout/page-container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatRelativeTime, formatNumber, formatDuration } from "@/lib/utils";
import { FileCode2, Clock, ArrowRight, Upload } from "lucide-react";

interface PageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function HistoryPage({ searchParams }: PageProps) {
  const { page: pageStr } = await searchParams;
  const page = Math.max(1, parseInt(pageStr || "1"));
  const limit = 10;
  const { items, total } = getAnalysisHistory(page, limit);
  const totalPages = Math.ceil(total / limit);

  if (items.length === 0 && page === 1) {
    return (
      <PageContainer>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <FileCode2 className="mb-4 h-12 w-12 text-muted-foreground" />
          <h3 className="mb-2 text-lg font-semibold">No analyses yet</h3>
          <p className="mb-6 max-w-sm text-sm text-muted-foreground">
            Upload a project to get started with your first analysis.
          </p>
          <Button size="sm" asChild>
            <Link href="/">
              <Upload className="mr-1.5 h-4 w-4" />
              Upload Project
            </Link>
          </Button>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analysis History</h1>
          <p className="text-sm text-muted-foreground">{total} analyses</p>
        </div>
        <Button size="sm" asChild>
          <Link href="/">
            <Upload className="mr-1.5 h-4 w-4" />
            New Analysis
          </Link>
        </Button>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <Link key={item.id} href={`/analysis/${item.id}`}>
            <Card className="transition-colors hover:bg-muted/30">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <FileCode2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{item.projectName}</span>
                      <Badge
                        variant={
                          item.status === "completed"
                            ? "default"
                            : item.status === "failed"
                              ? "destructive"
                              : "secondary"
                        }
                        className="text-[10px]"
                      >
                        {item.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{formatRelativeTime(item.createdAt)}</span>
                      {item.durationMs && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDuration(item.durationMs)}
                        </span>
                      )}
                      {item.fileCount > 0 && (
                        <span>{formatNumber(item.fileCount)} files</span>
                      )}
                      {item.primaryLanguage && <span>{item.primaryLanguage}</span>}
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          {page > 1 && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/history?page=${page - 1}`}>Previous</Link>
            </Button>
          )}
          <span className="flex items-center px-3 text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/history?page=${page + 1}`}>Next</Link>
            </Button>
          )}
        </div>
      )}
    </PageContainer>
  );
}
