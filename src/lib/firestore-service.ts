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
  Timestamp,
  DocumentReference,
  FirestoreError,
} from "firebase/firestore";
import { getFirebaseDb } from "./firebase";

type AnalysisRecord = {
  id: string;
  fileName: string;
  fileSize: number;
  projectName: string;
  status: string;
  resultJson: string | null;
  errorMessage: string | null;
  durationMs: number | null;
  aiTokensUsed: number | null;
  createdAt: string;
  updatedAt: string;
};

type NewAnalysisRecord = Omit<AnalysisRecord, "id">;

export class FirestoreService {
  private db = getFirebaseDb();
  private analysesCollection = "analyses";

  // Create a new analysis record
  async createAnalysis(
    userId: string,
    data: Omit<NewAnalysisRecord, "id" | "createdAt" | "updatedAt">
  ): Promise<AnalysisRecord> {
    try {
      const now = new Date().toISOString();
      const docRef = await addDoc(collection(this.db, this.analysesCollection), {
        userId,
        ...data,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

      return {
        id: docRef.id,
        ...data,
        createdAt: now,
        updatedAt: now,
      } as AnalysisRecord;
    } catch (error) {
      throw this.handleFirestoreError(error);
    }
  }

  // Get a single analysis by ID
  async getAnalysis(id: string, userId: string): Promise<AnalysisRecord | null> {
    try {
      const docRef = doc(this.db, this.analysesCollection, id);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        return null;
      }

      const data = docSnap.data();
      // Verify ownership
      if (data.userId !== userId) {
        throw new Error("Unauthorized");
      }

      return this.firestoreDocToAnalysis(id, data);
    } catch (error) {
      throw this.handleFirestoreError(error);
    }
  }

  // Get all analyses for a user
  async getUserAnalyses(userId: string): Promise<AnalysisRecord[]> {
    try {
      const q = query(
        collection(this.db, this.analysesCollection),
        where("userId", "==", userId)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) =>
        this.firestoreDocToAnalysis(doc.id, doc.data())
      );
    } catch (error) {
      throw this.handleFirestoreError(error);
    }
  }

  // Update analysis
  async updateAnalysis(
    id: string,
    userId: string,
    updates: Partial<NewAnalysisRecord>
  ): Promise<void> {
    try {
      const docRef = doc(this.db, this.analysesCollection, id);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        throw new Error("Analysis not found");
      }

      const data = docSnap.data();
      if (data.userId !== userId) {
        throw new Error("Unauthorized");
      }

      await updateDoc(docRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      throw this.handleFirestoreError(error);
    }
  }

  // Delete analysis
  async deleteAnalysis(id: string, userId: string): Promise<void> {
    try {
      const docRef = doc(this.db, this.analysesCollection, id);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        throw new Error("Analysis not found");
      }

      const data = docSnap.data();
      if (data.userId !== userId) {
        throw new Error("Unauthorized");
      }

      await deleteDoc(docRef);
    } catch (error) {
      throw this.handleFirestoreError(error);
    }
  }

  // Helper: Convert Firestore document to AnalysisRecord
  private firestoreDocToAnalysis(
    id: string,
    data: Record<string, unknown>
  ): AnalysisRecord {
    return {
      id,
      fileName: (data.fileName as string) || "",
      fileSize: (data.fileSize as number) || 0,
      projectName: (data.projectName as string) || "Unknown Project",
      status: (data.status as string) || "pending",
      resultJson: (data.resultJson as string) || null,
      errorMessage: (data.errorMessage as string) || null,
      durationMs: (data.durationMs as number) || null,
      aiTokensUsed: (data.aiTokensUsed as number) || null,
      createdAt: this.convertTimestamp(data.createdAt),
      updatedAt: this.convertTimestamp(data.updatedAt),
    } as AnalysisRecord;
  }

  // Helper: Convert Firestore Timestamp to ISO string
  private convertTimestamp(timestamp: unknown): string {
    if (!timestamp) return new Date().toISOString();

    if (timestamp instanceof Timestamp) {
      return timestamp.toDate().toISOString();
    }

    return new Date().toISOString();
  }

  // Helper: Handle Firestore errors
  private handleFirestoreError(error: unknown): Error {
    const fsError = error as FirestoreError;

    const errorMessages: { [key: string]: string } = {
      "permission-denied": "You don't have permission to access this resource",
      "not-found": "Document not found",
      "already-exists": "Document already exists",
      "failed-precondition": "Operation failed due to a precondition",
      "aborted": "Operation was aborted",
      "out-of-range": "Value is out of range",
      "unauthenticated": "You must be authenticated to perform this operation",
      "invalid-argument": "Invalid argument provided",
    };

    const message =
      errorMessages[fsError.code || ""] ||
      fsError.message ||
      "Database error";

    return new Error(message);
  }
}

// Singleton instance
let firestoreServiceInstance: FirestoreService | null = null;

export function getFirestoreService(): FirestoreService {
  if (!firestoreServiceInstance) {
    firestoreServiceInstance = new FirestoreService();
  }
  return firestoreServiceInstance;
}
