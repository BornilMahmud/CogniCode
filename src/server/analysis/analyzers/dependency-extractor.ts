import type { DependencyManifest, DependencyInfo } from "@/types/analysis";
import { promises as fs } from "node:fs";
import path from "node:path";
import { logger } from "@/server/utils/logger";

type ManifestParser = (content: string, filePath: string) => DependencyManifest;

const MANIFEST_PARSERS: Record<string, ManifestParser> = {
  "package.json": parsePackageJson,
  "requirements.txt": parseRequirementsTxt,
  "Pipfile": parsePipfile,
  "setup.py": parseSetupPy,
  "pyproject.toml": parsePyprojectToml,
  "go.mod": parseGoMod,
  "Gemfile": parseGemfile,
  "pom.xml": parsePomXml,
  "build.gradle": parseBuildGradle,
  "Cargo.toml": parseCargoToml,
  "composer.json": parseComposerJson,
};

export async function extractDependencies(projectRoot: string): Promise<DependencyManifest[]> {
  const manifests: DependencyManifest[] = [];

  for (const [filename, parser] of Object.entries(MANIFEST_PARSERS)) {
    const filePath = path.join(projectRoot, filename);
    try {
      const content = await fs.readFile(filePath, "utf-8");
      const manifest = parser(content, filename);
      if (manifest.dependencies.length > 0) {
        manifests.push(manifest);
      }
    } catch {
      // File doesn't exist, skip
    }
  }

  return manifests;
}

function parsePackageJson(content: string, source: string): DependencyManifest {
  const dependencies: DependencyInfo[] = [];

  try {
    const pkg = JSON.parse(content);

    if (pkg.dependencies) {
      for (const [name, version] of Object.entries(pkg.dependencies)) {
        dependencies.push({
          name,
          version: String(version),
          type: "runtime",
          category: categorizeDependency(name),
        });
      }
    }

    if (pkg.devDependencies) {
      for (const [name, version] of Object.entries(pkg.devDependencies)) {
        dependencies.push({
          name,
          version: String(version),
          type: "development",
          category: categorizeDependency(name),
        });
      }
    }

    if (pkg.peerDependencies) {
      for (const [name, version] of Object.entries(pkg.peerDependencies)) {
        dependencies.push({
          name,
          version: String(version),
          type: "peer",
          category: categorizeDependency(name),
        });
      }
    }
  } catch (e) {
    logger.warn("Failed to parse package.json", { error: String(e) });
  }

  return { source, dependencies };
}

function parseRequirementsTxt(content: string, source: string): DependencyManifest {
  const dependencies: DependencyInfo[] = [];
  const lines = content.split("\n");

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("-")) continue;

    const match = trimmed.match(/^([a-zA-Z0-9_.-]+)\s*(?:[><=!~]+\s*(.+))?/);
    if (match) {
      dependencies.push({
        name: match[1],
        version: match[2]?.trim() || "*",
        type: "runtime",
      });
    }
  }

  return { source, dependencies };
}

function parsePipfile(content: string, source: string): DependencyManifest {
  const dependencies: DependencyInfo[] = [];
  let currentSection: "runtime" | "development" | null = null;

  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (trimmed === "[packages]") {
      currentSection = "runtime";
      continue;
    }
    if (trimmed === "[dev-packages]") {
      currentSection = "development";
      continue;
    }
    if (trimmed.startsWith("[")) {
      currentSection = null;
      continue;
    }

    if (currentSection) {
      const match = trimmed.match(/^([a-zA-Z0-9_.-]+)\s*=\s*"?([^"]*)"?/);
      if (match) {
        dependencies.push({
          name: match[1],
          version: match[2] || "*",
          type: currentSection,
        });
      }
    }
  }

  return { source, dependencies };
}

function parseSetupPy(content: string, source: string): DependencyManifest {
  const dependencies: DependencyInfo[] = [];
  const installRequiresMatch = content.match(/install_requires\s*=\s*\[([\s\S]*?)\]/);

  if (installRequiresMatch) {
    const deps = installRequiresMatch[1].match(/['"]([^'"]+)['"]/g);
    if (deps) {
      for (const dep of deps) {
        const clean = dep.replace(/['"]/g, "");
        const match = clean.match(/^([a-zA-Z0-9_.-]+)\s*(?:[><=!~]+\s*(.+))?/);
        if (match) {
          dependencies.push({
            name: match[1],
            version: match[2] || "*",
            type: "runtime",
          });
        }
      }
    }
  }

  return { source, dependencies };
}

function parsePyprojectToml(content: string, source: string): DependencyManifest {
  const dependencies: DependencyInfo[] = [];
  const depsMatch = content.match(/\[project\][\s\S]*?dependencies\s*=\s*\[([\s\S]*?)\]/);

  if (depsMatch) {
    const deps = depsMatch[1].match(/['"]([^'"]+)['"]/g);
    if (deps) {
      for (const dep of deps) {
        const clean = dep.replace(/['"]/g, "");
        const match = clean.match(/^([a-zA-Z0-9_.-]+)\s*(?:[><=!~]+\s*(.+))?/);
        if (match) {
          dependencies.push({
            name: match[1],
            version: match[2] || "*",
            type: "runtime",
          });
        }
      }
    }
  }

  return { source, dependencies };
}

function parseGoMod(content: string, source: string): DependencyManifest {
  const dependencies: DependencyInfo[] = [];
  const requireBlock = content.match(/require\s*\(([\s\S]*?)\)/);

  if (requireBlock) {
    const lines = requireBlock[1].split("\n");
    for (const line of lines) {
      const match = line.trim().match(/^(\S+)\s+(\S+)/);
      if (match && !match[1].startsWith("//")) {
        dependencies.push({
          name: match[1],
          version: match[2],
          type: "runtime",
        });
      }
    }
  }

  const singleRequires = content.matchAll(/^require\s+(\S+)\s+(\S+)/gm);
  for (const match of singleRequires) {
    dependencies.push({
      name: match[1],
      version: match[2],
      type: "runtime",
    });
  }

  return { source, dependencies };
}

function parseGemfile(content: string, source: string): DependencyManifest {
  const dependencies: DependencyInfo[] = [];

  const gemMatches = content.matchAll(/gem\s+['"]([^'"]+)['"]\s*(?:,\s*['"]([^'"]*)['"]\s*)?/g);
  for (const match of gemMatches) {
    dependencies.push({
      name: match[1],
      version: match[2] || "*",
      type: "runtime",
    });
  }

  return { source, dependencies };
}

function parsePomXml(content: string, source: string): DependencyManifest {
  const dependencies: DependencyInfo[] = [];

  const depMatches = content.matchAll(
    /<dependency>\s*<groupId>([^<]+)<\/groupId>\s*<artifactId>([^<]+)<\/artifactId>\s*(?:<version>([^<]+)<\/version>)?\s*(?:<scope>([^<]+)<\/scope>)?/g
  );

  for (const match of depMatches) {
    const scope = match[4] || "compile";
    dependencies.push({
      name: `${match[1]}:${match[2]}`,
      version: match[3] || "managed",
      type: scope === "test" ? "development" : "runtime",
    });
  }

  return { source, dependencies };
}

function parseBuildGradle(content: string, source: string): DependencyManifest {
  const dependencies: DependencyInfo[] = [];

  const depMatches = content.matchAll(
    /(?:implementation|api|compile|testImplementation|testCompile|runtimeOnly|compileOnly)\s*[('"]([^)'"]+)[)'"]/g
  );

  for (const match of depMatches) {
    const depStr = match[1];
    const parts = depStr.split(":");
    const isTest = match[0].startsWith("test");

    if (parts.length >= 2) {
      dependencies.push({
        name: `${parts[0]}:${parts[1]}`,
        version: parts[2] || "*",
        type: isTest ? "development" : "runtime",
      });
    }
  }

  return { source, dependencies };
}

function parseCargoToml(content: string, source: string): DependencyManifest {
  const dependencies: DependencyInfo[] = [];
  let inDeps = false;
  let depType: "runtime" | "development" = "runtime";

  for (const line of content.split("\n")) {
    const trimmed = line.trim();

    if (trimmed === "[dependencies]") {
      inDeps = true;
      depType = "runtime";
      continue;
    }
    if (trimmed === "[dev-dependencies]") {
      inDeps = true;
      depType = "development";
      continue;
    }
    if (trimmed.startsWith("[") && inDeps) {
      inDeps = false;
      continue;
    }

    if (inDeps) {
      const match = trimmed.match(/^([a-zA-Z0-9_-]+)\s*=\s*(?:"([^"]+)"|{.*version\s*=\s*"([^"]+)".*})/);
      if (match) {
        dependencies.push({
          name: match[1],
          version: match[2] || match[3] || "*",
          type: depType,
        });
      }
    }
  }

  return { source, dependencies };
}

function parseComposerJson(content: string, source: string): DependencyManifest {
  const dependencies: DependencyInfo[] = [];

  try {
    const composer = JSON.parse(content);

    if (composer.require) {
      for (const [name, version] of Object.entries(composer.require)) {
        if (name === "php") continue;
        dependencies.push({
          name,
          version: String(version),
          type: "runtime",
        });
      }
    }

    if (composer["require-dev"]) {
      for (const [name, version] of Object.entries(composer["require-dev"])) {
        dependencies.push({
          name,
          version: String(version),
          type: "development",
        });
      }
    }
  } catch {
    // Invalid JSON
  }

  return { source, dependencies };
}

function categorizeDependency(name: string): string {
  const n = name.toLowerCase();
  if (n.startsWith("@types/")) return "types";
  if (n.includes("eslint") || n.includes("prettier") || n.includes("stylelint")) return "linting";
  if (n.includes("test") || n.includes("jest") || n.includes("vitest") || n.includes("mocha") || n.includes("cypress") || n.includes("playwright")) return "testing";
  if (n.includes("webpack") || n.includes("vite") || n.includes("rollup") || n.includes("esbuild") || n.includes("turbo") || n.includes("babel")) return "build";
  if (n.includes("react") || n.includes("vue") || n.includes("angular") || n.includes("svelte") || n.includes("next") || n.includes("nuxt")) return "framework";
  if (n.includes("express") || n.includes("fastify") || n.includes("koa") || n.includes("hono")) return "server";
  if (n.includes("tailwind") || n.includes("postcss") || n.includes("sass") || n.includes("styled")) return "styling";
  if (n.includes("prisma") || n.includes("drizzle") || n.includes("mongoose") || n.includes("sequelize") || n.includes("typeorm")) return "database";
  return "utility";
}
