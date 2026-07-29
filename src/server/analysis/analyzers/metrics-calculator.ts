import type { FileTreeNode, ProjectMetrics, LanguageBreakdown } from "@/types/analysis";

export function calculateMetrics(
  fileTree: FileTreeNode[],
  languages: LanguageBreakdown[]
): ProjectMetrics {
  let totalFiles = 0;
  let totalDirectories = 0;
  let totalSize = 0;
  let maxFileSize = 0;
  let maxFilePath = "";
  let maxDepth = 0;
  const filesByExtension: Record<string, number> = {};

  function walk(nodes: FileTreeNode[], depth: number) {
    if (depth > maxDepth) maxDepth = depth;

    for (const node of nodes) {
      if (node.type === "file") {
        totalFiles++;
        const size = node.size || 0;
        totalSize += size;

        if (size > maxFileSize) {
          maxFileSize = size;
          maxFilePath = node.path;
        }

        const ext = node.extension || "no-extension";
        filesByExtension[ext] = (filesByExtension[ext] || 0) + 1;
      } else {
        totalDirectories++;
        if (node.children) {
          walk(node.children, depth + 1);
        }
      }
    }
  }

  walk(fileTree, 0);

  const totalLines = languages.reduce((sum, lang) => sum + lang.lines, 0);

  return {
    totalFiles,
    totalDirectories,
    totalLines,
    totalSize,
    languageBreakdown: languages,
    averageFileSize: totalFiles > 0 ? Math.round(totalSize / totalFiles) : 0,
    maxFileSize,
    maxFilePath,
    maxDepth,
    filesByExtension,
  };
}
