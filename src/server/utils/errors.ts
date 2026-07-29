export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "AppError";
  }

  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        details: this.details,
      },
    };
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("VALIDATION_ERROR", message, 400, details);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super("NOT_FOUND", message, 404);
    this.name = "NotFoundError";
  }
}

export class AnalysisError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("ANALYSIS_ERROR", message, 422, details);
    this.name = "AnalysisError";
  }
}

export class AIError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("AI_ERROR", message, 502, details);
    this.name = "AIError";
  }
}

export class RateLimitError extends AppError {
  constructor(retryAfterMs: number) {
    super("RATE_LIMIT_EXCEEDED", "Too many requests. Please try again later.", 429, {
      retryAfterMs,
    });
    this.name = "RateLimitError";
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export function toErrorResponse(error: unknown): { status: number; body: object } {
  if (isAppError(error)) {
    return { status: error.statusCode, body: error.toJSON() };
  }

  const message = error instanceof Error ? error.message : "An unexpected error occurred";
  return {
    status: 500,
    body: {
      error: {
        code: "INTERNAL_ERROR",
        message,
      },
    },
  };
}
