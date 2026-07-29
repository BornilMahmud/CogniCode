import type { FileTreeNode, LanguageBreakdown } from "@/types/analysis";
import { promises as fs } from "node:fs";
import path from "node:path";
import { getLanguageColor } from "@/lib/utils";

const EXTENSION_TO_LANGUAGE: Record<string, string> = {
  ts: "TypeScript",
  tsx: "TypeScript",
  js: "JavaScript",
  jsx: "JavaScript",
  mjs: "JavaScript",
  cjs: "JavaScript",
  py: "Python",
  java: "Java",
  kt: "Kotlin",
  kts: "Kotlin",
  cs: "C#",
  go: "Go",
  rb: "Ruby",
  rs: "Rust",
  php: "PHP",
  swift: "Swift",
  dart: "Dart",
  c: "C",
  cpp: "C++",
  cc: "C++",
  cxx: "C++",
  h: "C",
  hpp: "C++",
  hxx: "C++",
  scala: "Scala",
  clj: "Clojure",
  ex: "Elixir",
  exs: "Elixir",
  erl: "Erlang",
  hs: "Haskell",
  lua: "Lua",
  r: "R",
  m: "Objective-C",
  mm: "Objective-C++",
  pl: "Perl",
  pm: "Perl",
  sh: "Shell",
  bash: "Shell",
  zsh: "Shell",
  fish: "Shell",
  ps1: "PowerShell",
  psm1: "PowerShell",
  sql: "SQL",
  html: "HTML",
  htm: "HTML",
  css: "CSS",
  scss: "SCSS",
  sass: "SASS",
  less: "LESS",
  vue: "Vue",
  svelte: "Svelte",
  astro: "Astro",
  md: "Markdown",
  mdx: "MDX",
  json: "JSON",
  yaml: "YAML",
  yml: "YAML",
  toml: "TOML",
  xml: "XML",
  graphql: "GraphQL",
  gql: "GraphQL",
  proto: "Protocol Buffers",
  tf: "Terraform",
  dockerfile: "Dockerfile",
};

export async function detectLanguages(
  fileTree: FileTreeNode[],
  projectRoot: string
): Promise<LanguageBreakdown[]> {
  const langStats = new Map<string, { files: number; lines: number }>();

  await collectLanguageStats(fileTree, projectRoot, langStats);

  const totalLines = Array.from(langStats.values()).reduce((sum, s) => sum + s.lines, 0);

  const breakdown: LanguageBreakdown[] = Array.from(langStats.entries())
    .map(([language, stats]) => ({
      language,
      files: stats.files,
      lines: stats.lines,
      percentage: totalLines > 0 ? Math.round((stats.lines / totalLines) * 1000) / 10 : 0,
      color: getLanguageColor(language),
    }))
    .sort((a, b) => b.lines - a.lines);

  return breakdown;
}

async function collectLanguageStats(
  nodes: FileTreeNode[],
  projectRoot: string,
  stats: Map<string, { files: number; lines: number }>
): Promise<void> {
  for (const node of nodes) {
    if (node.type === "directory" && node.children) {
      await collectLanguageStats(node.children, projectRoot, stats);
      continue;
    }

    if (node.type !== "file" || !node.extension) continue;

    let language = EXTENSION_TO_LANGUAGE[node.extension];

    if (!language) {
      if (node.name.toLowerCase() === "dockerfile") {
        language = "Dockerfile";
      } else if (node.name.toLowerCase() === "makefile") {
        language = "Makefile";
      } else {
        continue;
      }
    }

    let lines = 0;
    try {
      const fullPath = path.join(projectRoot, node.path);
      const content = await fs.readFile(fullPath, "utf-8");
      lines = content.split("\n").length;
    } catch {
      lines = 0;
    }

    const existing = stats.get(language) || { files: 0, lines: 0 };
    stats.set(language, {
      files: existing.files + 1,
      lines: existing.lines + lines,
    });
  }
}
