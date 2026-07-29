/**
 * Firebase Firestore Query Functions
 * Replaces SQLite database operations with Firestore
 */

import {
  collection,
  addDoc,
  getDoc,
  doc,
  query,
  where,
  getDocs,
  updateDoc,
  deleteDoc,
  setDoc,
  orderBy,
  limit,
  Timestamp,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import type { AnalysisReport } from "@/types/analysis";
import type { AnalysisHistoryItem } from "@/types/api";

const ANALYSES_COLLECTION = "analyses";

/**
 * Create a new analysis record in Firestore
 */
export async function createAnalysis(
  userId: string,
  data: {
    id: string;
    fileName: string;
    fileSize: number;
  }
): Promise<void> {
  try {
    const db = getFirebaseDb();
    const docRef = doc(db, ANALYSES_COLLECTION, data.id);
    const now = new Date().toISOString();

    await setDoc(docRef, {
      userId,
      status: "pending",
      fileName: data.fileName,
      fileSize: data.fileSize,
      projectName: "Unknown Project",
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    console.error("Error creating analysis:", error);
    throw error;
  }
}

/**
 * Update analysis status with optional additional fields
 */
export async function updateAnalysisStatus(
  userId: string,
  id: string,
  status: "pending" | "processing" | "completed" | "failed",
  updates?: {
    projectName?: string;
    resultJson?: string;
    errorMessage?: string;
    durationMs?: number;
    aiTokensUsed?: number;
  }
): Promise<void> {
  try {
    const db = getFirebaseDb();
    const docRef = doc(db, ANALYSES_COLLECTION, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error("Analysis not found");
    }

    const data = docSnap.data();
    if (data.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const now = new Date().toISOString();
    const updateData: Record<string, unknown> = {
      status,
      updatedAt: now,
    };

    if (updates?.projectName) updateData.projectName = updates.projectName;
    if (updates?.resultJson) updateData.resultJson = updates.resultJson;
    if (updates?.errorMessage) updateData.errorMessage = updates.errorMessage;
    if (updates?.durationMs !== undefined) updateData.durationMs = updates.durationMs;
    if (updates?.aiTokensUsed !== undefined) updateData.aiTokensUsed = updates.aiTokensUsed;

    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error("Error updating analysis status:", error);
    throw error;
  }
}

/**
 * Get a single analysis by ID
 */
export async function getAnalysisById(
  userId: string,
  id: string
): Promise<AnalysisReport | null> {
  try {
    const db = getFirebaseDb();
    const docRef = doc(db, ANALYSES_COLLECTION, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    const data = docSnap.data();
    
    // Verify ownership
    if (data.userId !== userId) {
      throw new Error("Unauthorized");
    }

    if (data.resultJson) {
      try {
        return JSON.parse(data.resultJson) as AnalysisReport;
      } catch {
        return buildMinimalReport(data, id);
      }
    }

    return buildMinimalReport(data, id);
  } catch (error) {
    console.error("Error fetching analysis:", error);
    throw error;
  }
}

/**
 * Get analysis history for a user with pagination
 */
export async function getAnalysisHistory(
  userId: string,
  page: number,
  pageSize: number
): Promise<{ items: AnalysisHistoryItem[]; total: number }> {
  try {
    const db = getFirebaseDb();
    const analysesRef = collection(db, ANALYSES_COLLECTION);

    // Get total count
    const totalQuery = query(analysesRef, where("userId", "==", userId));
    const totalSnapshot = await getDocs(totalQuery);
    const total = totalSnapshot.size;

    // Get paginated results
    const offset_val = (page - 1) * pageSize;
    const historyQuery = query(
      analysesRef,
      where("userId", "==", userId),
      orderBy("createdAt", "desc"),
      limit(pageSize + offset_val)
    );

    const querySnapshot = await getDocs(historyQuery);
    const records = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        resultJson: data.resultJson as string | undefined,
        fileName: data.fileName as string,
        projectName: data.projectName as string,
        status: data.status as string,
        createdAt: data.createdAt as string,
        durationMs: data.durationMs as number | undefined,
      };
    });

    // Apply offset manually since Firestore doesn't support offset well
    const paginatedRecords = records.slice(offset_val);

    const items: AnalysisHistoryItem[] = paginatedRecords.map((record) => {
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
  } catch (error) {
    console.error("Error fetching analysis history:", error);
    throw error;
  }
}

/**
 * Delete an analysis
 */
export async function deleteAnalysis(userId: string, id: string): Promise<boolean> {
  try {
    const db = getFirebaseDb();
    const docRef = doc(db, ANALYSES_COLLECTION, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return false;
    }

    const data = docSnap.data();
    if (data.userId !== userId) {
      throw new Error("Unauthorized");
    }

    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.error("Error deleting analysis:", error);
    throw error;
  }
}

/**
 * Helper function to build minimal report from Firestore record
 */
function buildMinimalReport(
  record: Record<string, unknown>,
  id: string
): AnalysisReport {
  return {
    id,
    status: (record.status as AnalysisReport["status"]) ?? "pending",
    fileName: (record.fileName as string) ?? "",
    fileSize: (record.fileSize as number) ?? 0,
    projectName: (record.projectName as string) ?? "Unknown Project",
    createdAt: (record.createdAt as string) ?? new Date().toISOString(),
    updatedAt: (record.updatedAt as string) ?? new Date().toISOString(),
    durationMs: (record.durationMs as number) ?? undefined,
    aiTokensUsed: (record.aiTokensUsed as number) ?? undefined,
    errorMessage: (record.errorMessage as string) ?? undefined,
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

