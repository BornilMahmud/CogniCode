import { z } from "zod";
import type { FileTreeNode } from "@/types/analysis";
import { logger } from "@/server/utils/logger";

export function validateAIResponse<T>(
  rawContent: string,
  schema: z.ZodType<T>,
  fileTree: FileTreeNode[]
): T {
  let content = rawContent.trim();

  if (content.startsWith("```json")) {
    content = content.replace(/^```json\s*/, "").replace(/```\s*$/, "");
  } else if (content.startsWith("```")) {
    content = content.replace(/^```\s*/, "").replace(/```\s*$/, "");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch (e) {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch {
        logger.error("Failed to parse AI response as JSON", e, {
          contentPreview: content.substring(0, 200),
        });
        throw new Error("AI response is not valid JSON");
      }
    } else {
      throw new Error("AI response does not contain JSON");
    }
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    logger.warn("AI response failed schema validation", {
      errors: result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
    });
    throw new Error(
      `AI response validation failed: ${result.error.issues.map((i) => i.message).join(", ")}`
    );
  }

  return result.data;
}
