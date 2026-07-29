"use client";

import { useState } from "react";
import { SectionCard } from "@/components/shared/section-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FolderTree, ChevronRight, ChevronDown, File, Folder } from "lucide-react";
import type { FileTreeNode } from "@/types/analysis";
import { cn } from "@/lib/utils";

interface FileTreeViewProps {
  fileTree: FileTreeNode[];
}

export function FileTreeView({ fileTree }: FileTreeViewProps) {
  return (
    <SectionCard title="File Structure" icon={<FolderTree className="h-4 w-4" />}>
      <ScrollArea className="max-h-[500px]">
        <div className="font-mono text-xs">
          {fileTree.map((node, i) => (
            <TreeNode key={i} node={node} depth={0} />
          ))}
        </div>
      </ScrollArea>
    </SectionCard>
  );
}

function TreeNode({ node, depth }: { node: FileTreeNode; depth: number }) {
  const [isOpen, setIsOpen] = useState(depth < 2);

  if (node.type === "directory") {
    return (
      <div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex w-full items-center gap-1 rounded px-1 py-0.5 text-left hover:bg-muted/60",
          )}
          style={{ paddingLeft: `${depth * 16 + 4}px` }}
        >
          {isOpen ? (
            <ChevronDown className="h-3 w-3 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-3 w-3 shrink-0 text-muted-foreground" />
          )}
          <Folder className="h-3.5 w-3.5 shrink-0 text-blue-500" />
          <span className="truncate">{node.name}</span>
        </button>
        {isOpen && node.children && (
          <div>
            {node.children.map((child, i) => (
              <TreeNode key={i} node={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-1 rounded px-1 py-0.5 text-muted-foreground"
      style={{ paddingLeft: `${depth * 16 + 20}px` }}
    >
      <File className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">{node.name}</span>
    </div>
  );
}
