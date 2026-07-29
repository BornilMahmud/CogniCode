import { NextRequest, NextResponse } from "next/server";
import { getAnalysisById, deleteAnalysis } from "@/server/db/firestore-queries";
import { toErrorResponse } from "@/server/utils/errors";
import { logger } from "@/server/utils/logger";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Get user ID from request header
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

    const { id } = await params;
    const analysis = await getAnalysisById(userId, id);

    if (!analysis) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Analysis not found" } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: analysis,
      meta: { timestamp: new Date().toISOString() },
    });
  } catch (error) {
    logger.error("Failed to get analysis", error);
    const { status, body } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Get user ID from request header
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

    const { id } = await params;
    const deleted = await deleteAnalysis(userId, id);

    if (!deleted) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Analysis not found" } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: { success: true },
      meta: { timestamp: new Date().toISOString() },
    });
  } catch (error) {
    logger.error("Failed to delete analysis", error);
    const { status, body } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
