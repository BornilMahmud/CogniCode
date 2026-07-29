import { NextRequest, NextResponse } from "next/server";
import { getAnalysisById } from "@/server/db/firestore-queries";
import { generateMarkdown } from "@/server/export/markdown";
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

    if (analysis.status !== "completed") {
      return NextResponse.json(
        {
          error: {
            code: "ANALYSIS_NOT_READY",
            message: "Analysis is not yet completed",
          },
        },
        { status: 422 }
      );
    }

    const markdown = generateMarkdown(analysis);

    return new NextResponse(markdown, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="${analysis.projectName}-analysis.md"`,
      },
    });
  } catch (error) {
    logger.error("Failed to export markdown", error);
    const { status, body } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
