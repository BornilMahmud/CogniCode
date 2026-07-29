import path from "node:path";
import { promises as fs } from "node:fs";
import type { FileTreeNode } from "@/types/analysis";
import { shouldIgnorePath, isBinaryFile } from "@/server/utils/file-utils";
import { getFileExtension } from "@/lib/utils";

export async function buildFileTree(projectRoot: string): Promise<FileTreeNode[]> {
  return buildTreeRecursive(projectRoot, projectRoot);
}

async function buildTreeRecursive(
  currentPath: string,
  basePath: string
): Promise<FileTreeNode[]> {
  const entries = await fs.readdir(currentPath, { withFileTypes: true });
  const nodes: FileTreeNode[] = [];

  const sorted = entries.sort((a, b) => {
    if (a.isDirectory() && !b.isDirectory()) return -1;
    if (!a.isDirectory() && b.isDirectory()) return 1;
    return a.name.localeCompare(b.name);
  });

  for (const entry of sorted) {
    const fullPath = path.join(currentPath, entry.name);
    const relativePath = path.relative(basePath, fullPath).replace(/\\/g, "/");

    if (shouldIgnorePath(relativePath)) continue;
    if (entry.isSymbolicLink()) continue;

    if (entry.isDirectory()) {
      const children = await buildTreeRecursive(fullPath, basePath);
      if (children.length > 0) {
        nodes.push({
          name: entry.name,
          path: relativePath,
          type: "directory",
          children,
        });
      }
    } else if (entry.isFile()) {
      if (isBinaryFile(entry.name)) continue;

      let size = 0;
      try {
        const stats = await fs.stat(fullPath);
        size = stats.size;
      } catch {
        continue;
      }

      nodes.push({
        name: entry.name,
        path: relativePath,
        type: "file",
        extension: getFileExtension(entry.name) || undefined,
        size,
      });
    }
  }

  return nodes;
}

export function flattenFileTree(tree: FileTreeNode[]): string[] {
  const paths: string[] = [];

  function walk(nodes: FileTreeNode[]) {
    for (const node of nodes) {
      paths.push(node.path);
      if (node.children) walk(node.children);
    }
  }

  walk(tree);
  return paths;
}

export function countNodes(tree: FileTreeNode[]): { files: number; directories: number } {
  let files = 0;
  let directories = 0;

  function walk(nodes: FileTreeNode[]) {
    for (const node of nodes) {
      if (node.type === "file") files++;
      else directories++;
      if (node.children) walk(node.children);
    }
  }

  walk(tree);
  return { files, directories };
}
