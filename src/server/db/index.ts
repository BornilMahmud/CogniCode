import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import path from "node:path";
import { existsSync, mkdirSync } from "node:fs";
import * as schema from "./schema";

function getDbPath(): string {
  let dbUrl = process.env.DATABASE_URL || "./data/codeready.db";
  
  // Convert relative paths to absolute paths
  if (!path.isAbsolute(dbUrl)) {
    dbUrl = path.resolve(process.cwd(), dbUrl);
  }
  
  const dir = path.dirname(dbUrl);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  return dbUrl;
}

let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb() {
  if (!dbInstance) {
    const dbPath = getDbPath();
    const sqlite = new Database(dbPath);
    sqlite.pragma("journal_mode = WAL");
    sqlite.pragma("foreign_keys = ON");

    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS analyses (
        id TEXT PRIMARY KEY,
        status TEXT NOT NULL DEFAULT 'pending',
        file_name TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        project_name TEXT NOT NULL DEFAULT 'Unknown Project',
        result_json TEXT,
        error_message TEXT,
        duration_ms INTEGER,
        ai_tokens_used INTEGER,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);

    dbInstance = drizzle(sqlite, { schema });
  }

  return dbInstance;
}
