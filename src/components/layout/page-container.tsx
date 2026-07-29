import { cn } from "@/lib/utils";

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <main className={cn("mx-auto max-w-screen-xl flex-1 px-4 py-8 sm:px-6", className)}>
      {children}
    </main>
  );
}
