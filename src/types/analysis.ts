export interface FileTreeNode {
  name: string;
  path: string;
  type: "file" | "directory";
  extension?: string;
  size?: number;
  children?: FileTreeNode[];
}

export interface LanguageBreakdown {
  language: string;
  files: number;
  lines: number;
  percentage: number;
  color: string;
}

export interface DependencyInfo {
  name: string;
  version: string;
  type: "runtime" | "development" | "peer";
  category?: string;
}

export interface DependencyManifest {
  source: string;
  dependencies: DependencyInfo[];
}

export interface FrameworkInfo {
  name: string;
  version?: string;
  category: "frontend" | "backend" | "testing" | "build" | "css" | "database" | "utility";
  confidence: "high" | "medium" | "low";
}

export interface EntryPoint {
  path: string;
  type: "main" | "script" | "config" | "convention";
  description: string;
}

export interface TechStackItem {
  name: string;
  version?: string;
  category:
    | "language"
    | "framework"
    | "library"
    | "database"
    | "build-tool"
    | "testing"
    | "devops"
    | "css"
    | "utility";
  subcategory?: string;
}

export interface ProjectMetrics {
  totalFiles: number;
  totalDirectories: number;
  totalLines: number;
  totalSize: number;
  languageBreakdown: LanguageBreakdown[];
  averageFileSize: number;
  maxFileSize: number;
  maxFilePath: string;
  maxDepth: number;
  filesByExtension: Record<string, number>;
}

export interface SecretFinding {
  type: string;
  path: string;
  line: number;
  redacted: boolean;
}

export interface AIProjectSummary {
  overview: string;
  purpose: string;
  targetUsers: string;
  keyFeatures: string[];
  assumptions?: string[];
}

export interface AIArchitectureAnalysis {
  pattern: string;
  description: string;
  layers: {
    name: string;
    description: string;
    components: string[];
  }[];
  dataFlow: string;
  diagram: string;
  strengths: string[];
  concerns: string[];
  assumptions?: string[];
}

export interface AIComponentBreakdown {
  components: {
    name: string;
    path: string;
    responsibility: string;
    dependencies: string[];
    type: "service" | "controller" | "model" | "view" | "utility" | "config" | "middleware" | "other";
  }[];
  assumptions?: string[];
}

export interface AnalysisReport {
  id: string;
  status: "pending" | "processing" | "completed" | "failed";
  fileName: string;
  fileSize: number;
  projectName: string;
  createdAt: string;
  updatedAt: string;
  durationMs?: number;
  aiTokensUsed?: number;
  errorMessage?: string;

  fileTree: FileTreeNode[];
  languages: LanguageBreakdown[];
  frameworks: FrameworkInfo[];
  dependencies: DependencyManifest[];
  entryPoints: EntryPoint[];
  techStack: TechStackItem[];
  metrics: ProjectMetrics;
  secretFindings: SecretFinding[];

  summary?: AIProjectSummary;
  architecture?: AIArchitectureAnalysis;
  components?: AIComponentBreakdown;
}

export interface AnalysisProgress {
  stage: AnalysisStage;
  progress: number;
  message: string;
}

export type AnalysisStage =
  | "uploading"
  | "extracting"
  | "analyzing_structure"
  | "analyzing_languages"
  | "analyzing_dependencies"
  | "analyzing_frameworks"
  | "building_context"
  | "ai_summary"
  | "ai_architecture"
  | "ai_components"
  | "assembling"
  | "complete"
  | "failed";
