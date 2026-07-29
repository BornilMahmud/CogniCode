import OpenAI from "openai";
import { logger } from "@/server/utils/logger";
import { AIError } from "@/server/utils/errors";

let clientInstance: OpenAI | null = null;

function getClient(): OpenAI {
  if (!clientInstance) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new AIError("OPENAI_API_KEY is not configured");
    }
    const baseURL = process.env.OPENAI_BASE_URL || "https://agentrouter.org/v1";
    clientInstance = new OpenAI({ apiKey, baseURL });
  }
  return clientInstance;
}

interface AIResult {
  content: string;
  tokens: number;
}

export async function analyzeWithAI(
  systemPrompt: string,
  userPrompt: string,
  retries = 2
): Promise<AIResult> {
  const client = getClient();
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      if (attempt > 0) {
        const delay = attempt * 2000;
        await new Promise((resolve) => setTimeout(resolve, delay));
        logger.info("Retrying AI call", { attempt, delay });
      }

      const model = process.env.OPENAI_MODEL || "claude-sonnet-4-20250514";
      const response = await client.chat.completions.create({
        model,
        max_tokens: 4096,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new AIError("AI returned no text content");
      }

      const totalTokens =
        (response.usage?.prompt_tokens || 0) + (response.usage?.completion_tokens || 0);

      return {
        content,
        tokens: totalTokens,
      };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (error instanceof OpenAI.APIError) {
        if (error.status === 401 || error.status === 403) {
          throw new AIError("Invalid API key or insufficient permissions", {
            status: error.status,
          });
        }

        if (error.status === 429 || error.status === 500 || error.status === 503) {
          logger.warn("Transient AI error, will retry", {
            status: error.status,
            attempt,
          });
          continue;
        }

        throw new AIError(`AI API error: ${error.message}`, { status: error.status });
      }

      if (attempt < retries) {
        logger.warn("AI call failed, will retry", { attempt, error: String(error) });
        continue;
      }
    }
  }

  throw new AIError(
    `AI analysis failed after ${retries + 1} attempts: ${lastError?.message || "Unknown error"}`
  );
}
