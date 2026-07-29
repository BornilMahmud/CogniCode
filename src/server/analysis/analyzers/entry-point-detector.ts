import type { FileTreeNode, EntryPoint } from "@/types/analysis";
import { promises as fs } from "node:fs";
import path from "node:path";

const CONVENTION_ENTRY_POINTS = [
  "index.ts",
  "index.tsx",
  "index.js",
  "index.jsx",
  "main.ts",
  "main.tsx",
  "main.js",
  "main.jsx",
  "app.ts",
  "app.tsx",
  "app.js",
  "app.jsx",
  "server.ts",
  "server.js",
  "main.py",
  "app.py",
  "manage.py",
  "wsgi.py",
  "asgi.py",
  "main.go",
  "cmd/main.go",
  "main.rs",
  "Main.java",
  "Program.cs",
  "config/routes.rb",
];

const FRAMEWORK_ENTRY_DIRS = [
  { dir: "src/app", description: "Next.js App Router" },
  { dir: "src/pages", description: "Next.js Pages Router / Vite React" },
  { dir: "pages", description: "Next.js Pages Router" },
  { dir: "app", description: "Next.js App Router / Rails" },
  { dir: "src", description: "Source directory" },
];

export async function detectEntryPoints(
  fileTree: FileTreeNode[],
  projectRoot: string
): Promise<EntryPoint[]> {
  const entryPoints: EntryPoint[] = [];
  const allPaths = flattenPaths(fileTree);

  const pkgJsonPath = path.join(projectRoot, "package.json");
  try {
    const pkgContent = await fs.readFile(pkgJsonPath, "utf-8");
    const pkg = JSON.parse(pkgContent);

    if (pkg.main && allPaths.includes(normalizeEntryPath(pkg.main))) {
      entryPoints.push({
        path: normalizeEntryPath(pkg.main),
        type: "main",
        description: "Package main entry point",
      });
    }

    if (pkg.scripts) {
      if (pkg.scripts.start) {
        entryPoints.push({
          path: "package.json (scripts.start)",
          type: "script",
          description: `Start script: ${pkg.scripts.start}`,
        });
      }
      if (pkg.scripts.dev) {
        entryPoints.push({
          path: "package.json (scripts.dev)",
          type: "script",
          description: `Dev script: ${pkg.scripts.dev}`,
        });
      }
    }
  } catch {
    // No package.json
  }

  for (const conventionPath of CONVENTION_ENTRY_POINTS) {
    if (allPaths.includes(conventionPath)) {
      if (!entryPoints.some((ep) => ep.path === conventionPath)) {
        entryPoints.push({
          path: conventionPath,
          type: "convention",
          description: `Convention-based entry point`,
        });
      }
    }

    const srcPath = `src/${conventionPath}`;
    if (allPaths.includes(srcPath)) {
      if (!entryPoints.some((ep) => ep.path === srcPath)) {
        entryPoints.push({
          path: srcPath,
          type: "convention",
          description: `Convention-based entry point (src/)`,
        });
      }
    }
  }

  for (const frameworkDir of FRAMEWORK_ENTRY_DIRS) {
    if (allPaths.some((p) => p.startsWith(frameworkDir.dir + "/"))) {
      const layoutFile = allPaths.find(
        (p) =>
          p === `${frameworkDir.dir}/layout.tsx` ||
          p === `${frameworkDir.dir}/layout.ts` ||
          p === `${frameworkDir.dir}/layout.jsx` ||
          p === `${frameworkDir.dir}/layout.js`
      );
      const pageFile = allPaths.find(
        (p) =>
          p === `${frameworkDir.dir}/page.tsx` ||
          p === `${frameworkDir.dir}/page.ts` ||
          p === `${frameworkDir.dir}/page.jsx` ||
          p === `${frameworkDir.dir}/page.js`
      );

      if (layoutFile) {
        entryPoints.push({
          path: layoutFile,
          type: "config",
          description: `${frameworkDir.description} root layout`,
        });
      }
      if (pageFile) {
        entryPoints.push({
          path: pageFile,
          type: "config",
          description: `${frameworkDir.description} root page`,
        });
      }
    }
  }

  const configFiles = [
    "next.config.js",
    "next.config.ts",
    "next.config.mjs",
    "vite.config.ts",
    "vite.config.js",
    "nuxt.config.ts",
    "nuxt.config.js",
    "svelte.config.js",
    "astro.config.mjs",
    "angular.json",
    "webpack.config.js",
    "tsconfig.json",
    "docker-compose.yml",
    "docker-compose.yaml",
    "Dockerfile",
    ".env.example",
  ];

  for (const configFile of configFiles) {
    if (allPaths.includes(configFile)) {
      entryPoints.push({
        path: configFile,
        type: "config",
        description: "Configuration file",
      });
    }
  }

  const readmeFile = allPaths.find(
    (p) => p.toLowerCase() === "readme.md" || p.toLowerCase() === "readme"
  );
  if (readmeFile) {
    entryPoints.push({
      path: readmeFile,
      type: "config",
      description: "Project README",
    });
  }

  return entryPoints;
}

function flattenPaths(tree: FileTreeNode[]): string[] {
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

function normalizeEntryPath(entryPath: string): string {
  return entryPath.replace(/^\.\//, "").replace(/\\/g, "/");
}
