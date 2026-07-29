import type { DeterministicResults } from "@/server/analysis/types";
import { promises as fs } from "node:fs";
import path from "node:path";
import { readFileContent } from "@/server/utils/file-utils";
import type {
  FileTreeNode,
  LanguageBreakdown,
  DependencyManifest,
  FrameworkInfo,
  EntryPoint,
  TechStackItem,
  ProjectMetrics,
} from "@/types/analysis";

const MAX_CONTEXT_CHARS = 150_000;
const MAX_KEY_FILES = 20;
const MAX_FILE_LINES = 300;

const KEY_FILE_PRIORITY: string[] = [
  "README.md",
  "readme.md",
  "README",
  "package.json",
  "requirements.txt",
  "Pipfile",
  "pyproject.toml",
  "go.mod",
  "Gemfile",
  "pom.xml",
  "build.gradle",
  "Cargo.toml",
  "composer.json",
  "next.config.ts",
  "next.config.js",
  "next.config.mjs",
  "vite.config.ts",
  "vite.config.js",
  "tsconfig.json",
  ".env.example",
  "docker-compose.yml",
  "docker-compose.yaml",
  "Dockerfile",
];

export async function buildContext(
  results: DeterministicResults,
  projectRoot: string,
  redactedContents: Map<string, string>
): Promise<string> {
  const sections: string[] = [];

  sections.push(buildFileTreeSection(results.fileTree));
  sections.push(buildLanguageSection(results.languages));
  sections.push(buildDependencySection(results.dependencies));
  sections.push(buildFrameworkSection(results.frameworks));
  sections.push(buildEntryPointSection(results.entryPoints));
  sections.push(buildTechStackSection(results.techStack));
  sections.push(buildMetricsSection(results.metrics));

  const keyFiles = await selectKeyFiles(results.fileTree, projectRoot, redactedContents, results.entryPoints);
  sections.push(keyFiles);

  let context = sections.join("\n\n");

  if (context.length > MAX_CONTEXT_CHARS) {
    context = context.substring(0, MAX_CONTEXT_CHARS) + "\n\n[Context truncated due to size]";
  }

  return `## Repository Context\n\n${context}`;
}

function buildFileTreeSection(fileTree: FileTreeNode[]): string {
  const lines: string[] = ["### File Structure"];
  flattenTreeToLines(fileTree, lines, 0);
  return lines.join("\n");
}

function flattenTreeToLines(nodes: FileTreeNode[], lines: string[], depth: number): void {
  const indent = "  ".repeat(depth);
  for (const node of nodes) {
    if (node.type === "directory") {
      lines.push(`${indent}${node.name}/`);
      if (node.children && depth < 4) {
        flattenTreeToLines(node.children, lines, depth + 1);
      }
    } else {
      lines.push(`${indent}${node.name}`);
    }
  }
}

function buildLanguageSection(languages: LanguageBreakdown[]): string {
  if (languages.length === 0) return "### Languages\nNo programming languages detected.";

  const lines = ["### Languages"];
  for (const lang of languages) {
    lines.push(`- ${lang.language}: ${lang.files} files, ${lang.lines} lines (${lang.percentage}%)`);
  }
  return lines.join("\n");
}

function buildDependencySection(dependencies: DependencyManifest[]): string {
  if (dependencies.length === 0) return "### Dependencies\nNo dependency manifests found.";

  const lines = ["### Dependencies"];
  for (const manifest of dependencies) {
    lines.push(`\nFrom ${manifest.source}:`);
    const runtime = manifest.dependencies.filter((d) => d.type === "runtime");
    const dev = manifest.dependencies.filter((d) => d.type === "development");

    if (runtime.length > 0) {
      lines.push("Runtime:");
      for (const dep of runtime.slice(0, 50)) {
        lines.push(`  - ${dep.name}@${dep.version}`);
      }
      if (runtime.length > 50) {
        lines.push(`  ... and ${runtime.length - 50} more`);
      }
    }

    if (dev.length > 0) {
      lines.push("Development:");
      for (const dep of dev.slice(0, 30)) {
        lines.push(`  - ${dep.name}@${dep.version}`);
      }
      if (dev.length > 30) {
        lines.push(`  ... and ${dev.length - 30} more`);
      }
    }
  }
  return lines.join("\n");
}

function buildFrameworkSection(frameworks: FrameworkInfo[]): string {
  if (frameworks.length === 0) return "### Frameworks\nNo frameworks detected.";

  const lines = ["### Detected Frameworks"];
  for (const fw of frameworks) {
    const version = fw.version ? ` v${fw.version}` : "";
    lines.push(`- ${fw.name}${version} (${fw.category}, confidence: ${fw.confidence})`);
  }
  return lines.join("\n");
}

function buildEntryPointSection(entryPoints: EntryPoint[]): string {
  if (entryPoints.length === 0) return "### Entry Points\nNo entry points detected.";

  const lines = ["### Entry Points"];
  for (const ep of entryPoints) {
    lines.push(`- ${ep.path} (${ep.type}): ${ep.description}`);
  }
  return lines.join("\n");
}

function buildTechStackSection(techStack: TechStackItem[]): string {
  if (techStack.length === 0) return "### Tech Stack\nNo technology stack identified.";

  const lines = ["### Technology Stack"];
  const grouped = new Map<string, TechStackItem[]>();

  for (const item of techStack) {
    const key = item.category;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(item);
  }

  for (const [category, items] of grouped) {
    lines.push(`\n${category}:`);
    for (const item of items) {
      const version = item.version ? ` v${item.version}` : "";
      lines.push(`  - ${item.name}${version}`);
    }
  }
  return lines.join("\n");
}

function buildMetricsSection(metrics: ProjectMetrics): string {
  return [
    "### Project Metrics",
    `- Total files: ${metrics.totalFiles}`,
    `- Total directories: ${metrics.totalDirectories}`,
    `- Total lines of code: ${metrics.totalLines}`,
    `- Average file size: ${metrics.averageFileSize} bytes`,
    `- Maximum directory depth: ${metrics.maxDepth}`,
  ].join("\n");
}

async function selectKeyFiles(
  fileTree: FileTreeNode[],
  projectRoot: string,
  redactedContents: Map<string, string>,
  entryPoints: { path: string }[]
): Promise<string> {
  const allPaths = flattenAllPaths(fileTree);
  const selectedPaths: string[] = [];

  for (const priority of KEY_FILE_PRIORITY) {
    const found = allPaths.find((p) => p.toLowerCase() === priority.toLowerCase());
    if (found && selectedPaths.length < MAX_KEY_FILES) {
      selectedPaths.push(found);
    }
  }

  for (const ep of entryPoints) {
    if (
      ep.path &&
      !ep.path.includes("(") &&
      allPaths.includes(ep.path) &&
      !selectedPaths.includes(ep.path) &&
      selectedPaths.length < MAX_KEY_FILES
    ) {
      selectedPaths.push(ep.path);
    }
  }

  const routeFiles = allPaths.filter(
    (p) =>
      (p.includes("route") || p.includes("router") || p.includes("controller") || p.includes("views")) &&
      !selectedPaths.includes(p)
  );
  for (const rf of routeFiles.slice(0, 3)) {
    if (selectedPaths.length < MAX_KEY_FILES) {
      selectedPaths.push(rf);
    }
  }

  const lines = ["### Key File Contents"];

  for (const filePath of selectedPaths) {
    const fullPath = path.join(projectRoot, filePath);

    let content: string;
    if (redactedContents.has(filePath)) {
      content = redactedContents.get(filePath)!;
      const fileLines = content.split("\n");
      if (fileLines.length > MAX_FILE_LINES) {
        content = fileLines.slice(0, MAX_FILE_LINES).join("\n") + `\n... (truncated)`;
      }
    } else {
      content = await readFileContent(fullPath, MAX_FILE_LINES);
    }

    if (content) {
      lines.push(`\n<repository-file path="${filePath}">`);
      lines.push(content);
      lines.push("</repository-file>");
    }
  }

  return lines.join("\n");
}

function flattenAllPaths(tree: FileTreeNode[]): string[] {
  const paths: string[] = [];
  function walk(nodes: FileTreeNode[]) {
    for (const node of nodes) {
      if (node.type === "file") paths.push(node.path);
      if (node.children) walk(node.children);
    }
  }
  walk(tree);
  return paths;
}
