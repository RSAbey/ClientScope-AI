/** Sprint 06 — Working AI Research Agent (browser intelligence only). */

export const RESEARCH_STEP_KEYS = [
  "receive_job",
  "create_plan",
  "request_session",
  "navigate",
  "observe",
  "read_html",
  "extract",
  "validate",
  "return_results",
] as const;

export type ResearchStepKey = (typeof RESEARCH_STEP_KEYS)[number];

export type ResearchStepStatus =
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "skipped";

export interface ResearchExecutionStep {
  key: ResearchStepKey;
  label: string;
  status: ResearchStepStatus;
  thought: string | null;
  startedAt: string | null;
  completedAt: string | null;
  error: string | null;
}

export interface ExtractedPageData {
  url: string;
  title: string;
  metaDescription: string | null;
  headings: { level: number; text: string }[];
  links: { href: string; text: string }[];
  images: { src: string; alt: string }[];
  stats: {
    headingCount: number;
    linkCount: number;
    imageCount: number;
    htmlLength: number;
  };
}

export interface ResearchValidationResult {
  passed: boolean;
  score: number;
  checks: {
    name: string;
    passed: boolean;
    message: string;
  }[];
}

export interface ResearchAgentThought {
  id: string;
  stepKey: ResearchStepKey | null;
  message: string;
  createdAt: string;
}

export interface ResearchAgentJob {
  id: string;
  title: string;
  targetUrl: string;
  notes: string | null;
  createdAt: string;
}

export type ResearchRunStatus =
  | "idle"
  | "running"
  | "completed"
  | "failed";

export interface ResearchAgentRun {
  id: string;
  job: ResearchAgentJob;
  status: ResearchRunStatus;
  sessionId: string | null;
  currentUrl: string | null;
  currentTitle: string | null;
  steps: ResearchExecutionStep[];
  thoughts: ResearchAgentThought[];
  extractedData: ExtractedPageData | null;
  validation: ResearchValidationResult | null;
  structuredJson: Record<string, unknown> | null;
  errorMessage: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchMemoryEntry {
  id: string;
  runId: string;
  key: string;
  value: unknown;
  createdAt: string;
}
