import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface CodeBlockProps {
  code: string;
  language?: string;
  className?: string;
  maxHeight?: string;
}

export function CodeBlock({ code, className, maxHeight = "400px" }: CodeBlockProps) {
  return (
    <ScrollArea className={cn("rounded-lg border bg-muted/50", className)} style={{ maxHeight }}>
      <pre className="p-4 text-xs leading-relaxed">
        <code className="font-mono text-foreground">{code}</code>
      </pre>
    </ScrollArea>
  );
}
