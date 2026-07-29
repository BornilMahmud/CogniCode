import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { MAX_UPLOAD_SIZE } from "@/lib/constants";
import { runAnalysis } from "@/server/analysis/orchestrator";
import {
  createAnalysis,
  updateAnalysisStatus,
} from "@/server/db/firestore-queries";
import { checkRateLimit, getRateLimitHeaders } from "@/server/utils/rate-limiter";
import { toErrorResponse, isAppError } from "@/server/utils/errors";
import { logger } from "@/server/utils/logger";

const activeStreams = new Map<string, ((data: string) => void)[]>();

export function getStreamListeners(id: string): ((data: string) => void)[] {
  return activeStreams.get(id) || [];
}

export function addStreamListener(id: string, listener: (data: string) => void): void {
  if (!activeStreams.has(id)) activeStreams.set(id, []);
  activeStreams.get(id)!.push(listener);
}

export function removeStreamListener(id: string, listener: (data: string) => void): void {
  const listeners = activeStreams.get(id);
  if (listeners) {
    const index = listeners.indexOf(listener);
    if (index >= 0) listeners.splice(index, 1);
    if (listeners.length === 0) activeStreams.delete(id);
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get user ID from request header (sent from authenticated client)
    const userId = request.headers.get("x-user-id");
    if (!userId) {
      return NextResponse.json(
        {
          error: {
            code: "AUTHENTICATION_ERROR",
            message: "User ID not provided. Please sign in.",
          },
        },
        { status: 401 }
      );
    }

    const ip = request.headers.get("x-forwarded-for") || "anonymous";
    const maxUpload = parseInt(process.env.RATE_LIMIT_UPLOAD_MAX || "10");
    const windowMs = parseInt(process.env.RATE_LIMIT_UPLOAD_WINDOW_MS || "3600000");

    checkRateLimit(`upload:${ip}`, maxUpload, windowMs);

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "No file provided" } },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_SIZE) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: `File size exceeds maximum of ${MAX_UPLOAD_SIZE / 1024 / 1024}MB`,
          },
        },
        { status: 400 }
      );
    }

    if (!file.name.toLowerCase().endsWith(".zip")) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Only ZIP files are supported" } },
        { status: 400 }
      );
    }

    const analysisId = nanoid(12);
    const buffer = Buffer.from(await file.arrayBuffer());

    // Create analysis in Firestore
    await createAnalysis(userId, {
      id: analysisId,
      fileName: file.name,
      fileSize: file.size,
    });

    await updateAnalysisStatus(userId, analysisId, "processing");

    runAnalysis(buffer, analysisId, file.name, (progress) => {
      const listeners = getStreamListeners(analysisId);
      const data = JSON.stringify(progress);
      for (const listener of listeners) {
        listener(`event: progress\ndata: ${data}\n\n`);
      }
    })
      .then((report) => {
        updateAnalysisStatus(userId, analysisId, "completed", {
          projectName: report.projectName,
          resultJson: JSON.stringify(report),
          durationMs: report.durationMs,
          aiTokensUsed: report.aiTokensUsed,
        });

        const listeners = getStreamListeners(analysisId);
        const data = JSON.stringify({ analysisId });
        for (const listener of listeners) {
          listener(`event: complete\ndata: ${data}\n\n`);
        }
      })
      .catch((error) => {
        logger.error("Analysis failed", error, { analysisId });
        const message = error instanceof Error ? error.message : "Analysis failed";
        updateAnalysisStatus(userId, analysisId, "failed", {
          errorMessage: message,
        });

        const listeners = getStreamListeners(analysisId);
        const data = JSON.stringify({ message });
        for (const listener of listeners) {
          listener(`event: error\ndata: ${data}\n\n`);
        }
      });

    const rateLimitHeaders = getRateLimitHeaders(`upload:${ip}`, maxUpload, windowMs);

    return NextResponse.json(
      {
        data: { id: analysisId, status: "processing" as const },
        meta: { timestamp: new Date().toISOString() },
      },
      { status: 202, headers: rateLimitHeaders }
    );
  } catch (error) {
    if (isAppError(error)) {
      return NextResponse.json(error.toJSON(), { status: error.statusCode });
    }
    logger.error("Upload failed", error);
    const { status, body } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
