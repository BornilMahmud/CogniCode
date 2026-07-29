import { NextRequest, NextResponse } from "next/server";
import { getAnalysisHistory } from "@/server/db/firestore-queries";
import { toErrorResponse } from "@/server/utils/errors";
import { logger } from "@/server/utils/logger";

export async function GET(request: NextRequest) {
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

    const searchParams = request.nextUrl.searchParams;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10")));

    const { items, total } = await getAnalysisHistory(userId, page, limit);

    return NextResponse.json({
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error("Failed to get analysis history", error);
    const { status, body } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
