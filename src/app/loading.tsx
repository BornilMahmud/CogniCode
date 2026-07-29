import { Skeleton } from "@/components/ui/skeleton";
import { PageContainer } from "@/components/layout/page-container";

export default function Loading() {
  return (
    <PageContainer>
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="text-center">
          <Skeleton className="mx-auto mb-3 h-10 w-80" />
          <Skeleton className="mx-auto h-5 w-96" />
        </div>
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    </PageContainer>
  );
}
