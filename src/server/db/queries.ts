import { eq, desc, sql } from "drizzle-orm";
import { getDb } from "./index";
import { analyses, type AnalysisRecord } from "./schema";
import type { AnalysisReport } from "@/types/analysis";
import type { AnalysisHistoryItem } from "@/types/api";

export function createAnalysis(data: {
  id: string;
  fileName: string;
  fileSize: number;
}): void {
  const db = getDb();
  const now = new Date().toISOString();
  db.insert(analyses)
    .values({
      id: data.id,
      status: "pending",
      fileName: data.fileName,
      fileSize: data.fileSize,
      createdAt: now,
      updatedAt: now,
    })
    .run();
}

export function updateAnalysisStatus(
  id: string,
  status: AnalysisRecord["status"],
  updates?: {
    projectName?: string;
    resultJson?: string;
    errorMessage?: string;
    durationMs?: number;
    aiTokensUsed?: number;
  }
): void {
  const db = getDb();
  const now = new Date().toISOString();

  db.update(analyses)
    .set({
      status,
      updatedAt: now,
      ...(updates?.projectName && { projectName: updates.projectName }),
      ...(updates?.resultJson && { resultJson: updates.resultJson }),
      ...(updates?.errorMessage && { errorMessage: updates.errorMessage }),
      ...(updates?.durationMs !== undefined && { durationMs: updates.durationMs }),
      ...(updates?.aiTokensUsed !== undefined && { aiTokensUsed: updates.aiTokensUsed }),
    })
    .where(eq(analyses.id, id))
    .run();
}

export function getAnalysisById(id: string): AnalysisReport | null {
  const db = getDb();
  const record = db.select().from(analyses).where(eq(analyses.id, id)).get();

  if (!record) return null;

  if (record.resultJson) {
    try {
      return JSON.parse(record.resultJson) as AnalysisReport;
    } catch {
      return buildMinimalReport(record);
    }
  }

  return buildMinimalReport(record);
}

export function getAnalysisHistory(
  page: number,
  limit: number
): { items: AnalysisHistoryItem[]; total: number } {
  const db = getDb();

  const countResult = db
    .select({ count: sql<number>`count(*)` })
    .from(analyses)
    .get();
  const total = countResult?.count ?? 0;

  const offset = (page - 1) * limit;
  const records = db
    .select()
    .from(analyses)
    .orderBy(desc(analyses.createdAt))
    .limit(limit)
    .offset(offset)
    .all();

  const items: AnalysisHistoryItem[] = records.map((record) => {
    let languageCount = 0;
    let primaryLanguage: string | undefined;
    let fileCount = 0;

    if (record.resultJson) {
      try {
        const result = JSON.parse(record.resultJson) as AnalysisReport;
        languageCount = result.languages?.length ?? 0;
        primaryLanguage = result.languages?.[0]?.language;
        fileCount = result.metrics?.totalFiles ?? 0;
      } catch {
        // Ignore parse errors
      }
    }

    return {
      id: record.id,
      fileName: record.fileName,
      projectName: record.projectName,
      status: record.status as AnalysisHistoryItem["status"],
      createdAt: record.createdAt,
      durationMs: record.durationMs ?? undefined,
      languageCount,
      primaryLanguage,
      fileCount,
    };
  });

  return { items, total };
}

export function deleteAnalysis(id: string): boolean {
  const db = getDb();
  const result = db.delete(analyses).where(eq(analyses.id, id)).run();
  return result.changes > 0;
}

function buildMinimalReport(record: AnalysisRecord): AnalysisReport {
  return {
    id: record.id,
    status: record.status as AnalysisReport["status"],
    fileName: record.fileName,
    fileSize: record.fileSize,
    projectName: record.projectName,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    durationMs: record.durationMs ?? undefined,
    aiTokensUsed: record.aiTokensUsed ?? undefined,
    errorMessage: record.errorMessage ?? undefined,
    fileTree: [],
    languages: [],
    frameworks: [],
    dependencies: [],
    entryPoints: [],
    techStack: [],
    metrics: {
      totalFiles: 0,
      totalDirectories: 0,
      totalLines: 0,
      totalSize: 0,
      languageBreakdown: [],
      averageFileSize: 0,
      maxFileSize: 0,
      maxFilePath: "",
      maxDepth: 0,
      filesByExtension: {},
    },
    secretFindings: [],
  };
}
