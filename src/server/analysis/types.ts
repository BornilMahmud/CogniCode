import type {
  FileTreeNode,
  LanguageBreakdown,
  FrameworkInfo,
  DependencyManifest,
  EntryPoint,
  TechStackItem,
  ProjectMetrics,
  SecretFinding,
  AnalysisProgress,
} from "@/types/analysis";

export interface AnalyzerContext {
  projectRoot: string;
  onProgress: (progress: AnalysisProgress) => void;
}

export interface DeterministicResults {
  fileTree: FileTreeNode[];
  languages: LanguageBreakdown[];
  frameworks: FrameworkInfo[];
  dependencies: DependencyManifest[];
  entryPoints: EntryPoint[];
  techStack: TechStackItem[];
  metrics: ProjectMetrics;
  secretFindings: SecretFinding[];
  keyFileContents: Map<string, string>;
}
