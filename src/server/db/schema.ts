import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const analyses = sqliteTable("analyses", {
  id: text("id").primaryKey(),
  status: text("status", { enum: ["pending", "processing", "completed", "failed"] })
    .notNull()
    .default("pending"),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size").notNull(),
  projectName: text("project_name").notNull().default("Unknown Project"),
  resultJson: text("result_json"),
  errorMessage: text("error_message"),
  durationMs: integer("duration_ms"),
  aiTokensUsed: integer("ai_tokens_used"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export type AnalysisRecord = typeof analyses.$inferSelect;
export type NewAnalysisRecord = typeof analyses.$inferInsert;
