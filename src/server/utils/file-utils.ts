import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { IGNORED_DIRECTORIES, BINARY_EXTENSIONS } from "@/lib/constants";
import { getFileExtension } from "@/lib/utils";

export async function createTempDirectory(prefix: string): Promise<string> {
  const tempBase = path.join(os.tmpdir(), "codeready");
  await fs.mkdir(tempBase, { recursive: true });
  return fs.mkdtemp(path.join(tempBase, `${prefix}-`));
}

export async function cleanupDirectory(dirPath: string): Promise<void> {
  try {
    await fs.rm(dirPath, { recursive: true, force: true });
  } catch {
    // Best-effort cleanup
  }
}

export function shouldIgnorePath(filePath: string): boolean {
  const segments = filePath.split(/[/\\]/);
  return segments.some((segment) => IGNORED_DIRECTORIES.has(segment));
}

export function isBinaryFile(filePath: string): boolean {
  const ext = getFileExtension(filePath);
  return BINARY_EXTENSIONS.has(ext);
}

export async function readFileContent(filePath: string, maxLines = 500): Promise<string> {
  try {
    const content = await fs.readFile(filePath, "utf-8");
    const lines = content.split("\n");
    if (lines.length > maxLines) {
      return lines.slice(0, maxLines).join("\n") + `\n... (truncated, ${lines.length - maxLines} more lines)`;
    }
    return content;
  } catch {
    return "";
  }
}

export async function getFileSize(filePath: string): Promise<number> {
  try {
    const stats = await fs.stat(filePath);
    return stats.size;
  } catch {
    return 0;
  }
}

export function sanitizePath(filePath: string): string | null {
  const normalized = path.normalize(filePath).replace(/\\/g, "/");

  if (normalized.includes("..") || path.isAbsolute(normalized)) {
    return null;
  }

  if (normalized.includes("\0")) {
    return null;
  }

  return normalized;
}

export async function walkDirectory(
  dirPath: string,
  basePath: string = dirPath
): Promise<{ path: string; size: number; isDirectory: boolean }[]> {
  const results: { path: string; size: number; isDirectory: boolean }[] = [];

  async function walk(currentPath: string): Promise<void> {
    const entries = await fs.readdir(currentPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);
      const relativePath = path.relative(basePath, fullPath).replace(/\\/g, "/");

      if (shouldIgnorePath(relativePath)) continue;

      if (entry.isSymbolicLink()) continue;

      if (entry.isDirectory()) {
        results.push({ path: relativePath, size: 0, isDirectory: true });
        await walk(fullPath);
      } else if (entry.isFile()) {
        if (isBinaryFile(entry.name)) continue;
        const size = await getFileSize(fullPath);
        results.push({ path: relativePath, size, isDirectory: false });
      }
    }
  }

  await walk(dirPath);
  return results;
}
