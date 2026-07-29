import AdmZip from "adm-zip";
import path from "node:path";
import { promises as fs } from "node:fs";
import {
  MAX_UPLOAD_SIZE,
  MAX_ARCHIVE_ENTRIES,
  MAX_DECOMPRESSED_SIZE,
  MAX_COMPRESSION_RATIO,
} from "@/lib/constants";
import { ValidationError } from "./errors";
import { sanitizePath, createTempDirectory } from "./file-utils";
import { logger } from "./logger";

const ZIP_MAGIC_BYTES = Buffer.from([0x50, 0x4b, 0x03, 0x04]);

export function validateZipBuffer(buffer: Buffer): void {
  if (buffer.length < 4 || !buffer.subarray(0, 4).equals(ZIP_MAGIC_BYTES)) {
    throw new ValidationError("Invalid file format. Please upload a ZIP archive.", {
      field: "file",
      received: "non-zip",
    });
  }

  if (buffer.length > MAX_UPLOAD_SIZE) {
    throw new ValidationError(
      `File size exceeds the maximum allowed size of ${MAX_UPLOAD_SIZE / 1024 / 1024}MB.`,
      { field: "file", maxSize: MAX_UPLOAD_SIZE, receivedSize: buffer.length }
    );
  }
}

export async function extractZip(buffer: Buffer): Promise<string> {
  validateZipBuffer(buffer);

  const zip = new AdmZip(buffer);
  const entries = zip.getEntries();

  if (entries.length > MAX_ARCHIVE_ENTRIES) {
    throw new ValidationError(
      `Archive contains too many entries (${entries.length}). Maximum is ${MAX_ARCHIVE_ENTRIES}.`,
      { entryCount: entries.length }
    );
  }

  let totalDecompressedSize = 0;
  for (const entry of entries) {
    totalDecompressedSize += entry.header.size;
  }

  if (totalDecompressedSize > MAX_DECOMPRESSED_SIZE) {
    throw new ValidationError(
      `Decompressed size (${Math.round(totalDecompressedSize / 1024 / 1024)}MB) exceeds the maximum of ${MAX_DECOMPRESSED_SIZE / 1024 / 1024}MB.`,
      { decompressedSize: totalDecompressedSize }
    );
  }

  if (buffer.length > 0) {
    const ratio = totalDecompressedSize / buffer.length;
    if (ratio > MAX_COMPRESSION_RATIO) {
      throw new ValidationError(
        "Suspicious compression ratio detected. The archive may be malicious.",
        { compressionRatio: ratio }
      );
    }
  }

  const extractDir = await createTempDirectory("extract");

  let extractedCount = 0;
  for (const entry of entries) {
    if (entry.isDirectory) continue;

    const sanitized = sanitizePath(entry.entryName);
    if (!sanitized) {
      logger.warn("Skipping entry with unsafe path", { entryName: entry.entryName });
      continue;
    }

    const targetPath = path.join(extractDir, sanitized);

    if (!targetPath.startsWith(extractDir)) {
      logger.warn("Path traversal attempt blocked", { entryName: entry.entryName });
      continue;
    }

    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    const data = entry.getData();
    await fs.writeFile(targetPath, data);
    extractedCount++;
  }

  logger.info("ZIP extracted successfully", {
    entryCount: entries.length,
    extractedCount,
    extractDir,
  });

  return findProjectRoot(extractDir);
}

async function findProjectRoot(extractDir: string): Promise<string> {
  const entries = await fs.readdir(extractDir, { withFileTypes: true });

  const directories = entries.filter((e) => e.isDirectory() && !e.name.startsWith(".") && e.name !== "__MACOSX");
  const files = entries.filter((e) => e.isFile());

  if (directories.length === 1 && files.length === 0) {
    return path.join(extractDir, directories[0].name);
  }

  return extractDir;
}
