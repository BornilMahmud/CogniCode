import { NextResponse } from "next/server";
import { APP_VERSION } from "@/lib/constants";

const startTime = Date.now();

export async function GET() {
  const checks = {
    database: "ok" as "ok" | "error",
    ai: "unchecked" as "ok" | "error" | "unchecked",
    storage: "ok" as "ok" | "error",
  };

  try {
    const { getFirebaseDb } = await import("@/lib/firebase");
    getFirebaseDb();
  } catch {
    checks.database = "error";
  }

  if (process.env.OPENAI_API_KEY) {
    checks.ai = "ok";
  }

  const status =
    checks.database === "ok" && checks.storage === "ok" ? "healthy" : "degraded";

  return NextResponse.json({
    data: {
      status,
      version: APP_VERSION,
      uptime: Math.floor((Date.now() - startTime) / 1000),
      checks,
    },
    meta: { timestamp: new Date().toISOString() },
  });
}
