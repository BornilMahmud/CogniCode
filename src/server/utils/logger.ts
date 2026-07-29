type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  msg: string;
  time: number;
  [key: string]: unknown;
}

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const currentLevel: LogLevel = (process.env.LOG_LEVEL as LogLevel) || "info";

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[currentLevel];
}

function createEntry(level: LogLevel, msg: string, data?: Record<string, unknown>): LogEntry {
  return {
    level,
    msg,
    time: Date.now(),
    ...data,
  };
}

function write(entry: LogEntry): void {
  const output = JSON.stringify(entry);
  if (entry.level === "error") {
    console.error(output);
  } else if (entry.level === "warn") {
    console.warn(output);
  } else {
    console.log(output);
  }
}

export const logger = {
  debug(msg: string, data?: Record<string, unknown>): void {
    if (shouldLog("debug")) write(createEntry("debug", msg, data));
  },

  info(msg: string, data?: Record<string, unknown>): void {
    if (shouldLog("info")) write(createEntry("info", msg, data));
  },

  warn(msg: string, data?: Record<string, unknown>): void {
    if (shouldLog("warn")) write(createEntry("warn", msg, data));
  },

  error(msg: string, error?: unknown, data?: Record<string, unknown>): void {
    if (!shouldLog("error")) return;
    const errorData: Record<string, unknown> = { ...data };
    if (error instanceof Error) {
      errorData.errorName = error.name;
      errorData.errorMessage = error.message;
      errorData.stack = error.stack;
    } else if (error !== undefined) {
      errorData.errorValue = String(error);
    }
    write(createEntry("error", msg, errorData));
  },

  child(context: Record<string, unknown>) {
    return {
      debug: (msg: string, data?: Record<string, unknown>) =>
        logger.debug(msg, { ...context, ...data }),
      info: (msg: string, data?: Record<string, unknown>) =>
        logger.info(msg, { ...context, ...data }),
      warn: (msg: string, data?: Record<string, unknown>) =>
        logger.warn(msg, { ...context, ...data }),
      error: (msg: string, error?: unknown, data?: Record<string, unknown>) =>
        logger.error(msg, error, { ...context, ...data }),
    };
  },
};
