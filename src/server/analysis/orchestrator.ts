import type { AnalysisReport, AnalysisProgress } from "@/types/analysis";
import type { DeterministicResults } from "./types";
import { extractRepository } from "./analyzers/file-extractor";
import { buildFileTree } from "./analyzers/file-tree";
import { detectLanguages } from "./analyzers/language-detector";
import { extractDependencies } from "./analyzers/dependency-extractor";
import { detectFrameworks } from "./analyzers/framework-detector";
import { detectEntryPoints } from "./analyzers/entry-point-detector";
import { aggregateTechStack } from "./analyzers/tech-stack-aggregator";
import { calculateMetrics } from "./analyzers/metrics-calculator";
import { scanForSecrets } from "./analyzers/secret-scanner";
import { buildContext } from "@/server/ai/context-builder";
import { analyzeWithAI } from "@/server/ai/client";
import { validateAIResponse } from "@/server/ai/response-validator";
import { projectSummarySchema, architectureAnalysisSchema, componentBreakdownSchema } from "@/server/ai/schemas";
import { buildProjectSummaryPrompt } from "@/server/ai/prompts/project-summary";
import { buildArchitecturePrompt } from "@/server/ai/prompts/architecture-analysis";
import { buildComponentPrompt } from "@/server/ai/prompts/component-breakdown";
import { SYSTEM_PROMPT } from "@/server/ai/prompts/system";
import { cleanupDirectory } from "@/server/utils/file-utils";
import { logger } from "@/server/utils/logger";

export async function runAnalysis(
  buffer: Buffer,
  analysisId: string,
  fileName: string,
  onProgress: (progress: AnalysisProgress) => void
): Promise<AnalysisReport> {
  const startTime = Date.now();
  const log = logger.child({ analysisId });
  let projectRoot = "";
  let totalTokens = 0;

  try {
    onProgress({ stage: "extracting", progress: 0.1, message: "Extracting files..." });
    projectRoot = await extractRepository(buffer);
    log.info("Repository extracted", { projectRoot });

    onProgress({ stage: "analyzing_structure", progress: 0.2, message: "Building file tree..." });
    const fileTree = await buildFileTree(projectRoot);
    log.info("File tree built");

    onProgress({ stage: "analyzing_languages", progress: 0.3, message: "Detecting languages..." });
    const [languages, dependencies] = await Promise.all([
      detectLanguages(fileTree, projectRoot),
      extractDependencies(projectRoot),
    ]);
    log.info("Languages and dependencies analyzed", {
      languageCount: languages.length,
      manifestCount: dependencies.length,
    });

    onProgress({ stage: "analyzing_dependencies", progress: 0.4, message: "Analyzing dependencies..." });
    const [frameworks, entryPoints, secretResults] = await Promise.all([
      detectFrameworks(dependencies, projectRoot),
      detectEntryPoints(fileTree, projectRoot),
      scanForSecrets(fileTree, projectRoot),
    ]);
    log.info("Frameworks and entry points detected", {
      frameworkCount: frameworks.length,
      entryPointCount: entryPoints.length,
      secretCount: secretResults.findings.length,
    });

    onProgress({ stage: "analyzing_frameworks", progress: 0.5, message: "Identifying tech stack..." });
    const techStack = aggregateTechStack(languages, frameworks, dependencies);
    const metrics = calculateMetrics(fileTree, languages);

    const deterministicResults: DeterministicResults = {
      fileTree,
      languages,
      frameworks,
      dependencies,
      entryPoints,
      techStack,
      metrics,
      secretFindings: secretResults.findings,
      keyFileContents: new Map(),
    };

    onProgress({ stage: "building_context", progress: 0.55, message: "Building AI context..." });
    const context = await buildContext(deterministicResults, projectRoot, secretResults.redactedContents);

    let summary = undefined;
    let architecture = undefined;
    let components = undefined;

    const hasApiKey = !!process.env.OPENAI_API_KEY;

    if (hasApiKey) {
      try {
        onProgress({ stage: "ai_summary", progress: 0.65, message: "Generating project summary..." });
        const summaryPrompt = buildProjectSummaryPrompt(context);
        const summaryResult = await analyzeWithAI(SYSTEM_PROMPT, summaryPrompt);
        totalTokens += summaryResult.tokens;
        summary = validateAIResponse(summaryResult.content, projectSummarySchema, fileTree);
        log.info("AI summary generated", { tokens: summaryResult.tokens });
      } catch (e) {
        log.error("AI summary generation failed", e);
      }

      try {
        onProgress({ stage: "ai_architecture", progress: 0.75, message: "Analyzing architecture..." });
        const archPrompt = buildArchitecturePrompt(context);
        const archResult = await analyzeWithAI(SYSTEM_PROMPT, archPrompt);
        totalTokens += archResult.tokens;
        architecture = validateAIResponse(archResult.content, architectureAnalysisSchema, fileTree);
        log.info("AI architecture analysis generated", { tokens: archResult.tokens });
      } catch (e) {
        log.error("AI architecture analysis failed", e);
      }

      try {
        onProgress({ stage: "ai_components", progress: 0.85, message: "Breaking down components..." });
        const compPrompt = buildComponentPrompt(context);
        const compResult = await analyzeWithAI(SYSTEM_PROMPT, compPrompt);
        totalTokens += compResult.tokens;
        components = validateAIResponse(compResult.content, componentBreakdownSchema, fileTree);
        log.info("AI component breakdown generated", { tokens: compResult.tokens });
      } catch (e) {
        log.error("AI component breakdown failed", e);
      }
    } else {
      log.warn("OPENAI_API_KEY not set, skipping AI analysis");
    }

    onProgress({ stage: "assembling", progress: 0.95, message: "Assembling report..." });

    const projectName = await detectProjectName(fileTree, projectRoot, fileName);
    const durationMs = Date.now() - startTime;

    const report: AnalysisReport = {
      id: analysisId,
      status: "completed",
      fileName,
      fileSize: buffer.length,
      projectName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      durationMs,
      aiTokensUsed: totalTokens,
      fileTree,
      languages,
      frameworks,
      dependencies,
      entryPoints,
      techStack,
      metrics,
      secretFindings: secretResults.findings.map((f) => ({ ...f, redacted: true })),
      summary,
      architecture,
      components,
    };

    onProgress({ stage: "complete", progress: 1.0, message: "Analysis complete!" });
    log.info("Analysis completed", { durationMs, totalTokens, projectName });

    return report;
  } finally {
    if (projectRoot) {
      await cleanupDirectory(projectRoot);
    }
  }
}

async function detectProjectName(
  fileTree: { path: string; name: string; type: string }[],
  projectRoot: string,
  fileName: string
): Promise<string> {
  try {
    const { promises: fs } = await import("node:fs");
    const path = await import("node:path");
    const pkgPath = path.join(projectRoot, "package.json");
    const content = await fs.readFile(pkgPath, "utf-8");
    const pkg = JSON.parse(content);
    if (pkg.name && typeof pkg.name === "string") {
      return pkg.name;
    }
  } catch {
    // No package.json or no name field
  }

  const baseName = fileName.replace(/\.zip$/i, "");
  if (baseName && baseName !== "upload") {
    return baseName;
  }

  return "Untitled Project";
}
