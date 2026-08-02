import type {
  BrowserSessionStatus,
  EngineState,
  PipelineStage,
  ValidationCheck,
} from "@/types/browser-research";

export const BROWSER_SESSION_STATUS_LABELS: Record<BrowserSessionStatus, string> = {
  idle: "Idle",
  launching: "Launching",
  running: "Running",
  paused: "Paused",
  navigating: "Navigating",
  closing: "Closing",
  closed: "Closed",
  error: "Error",
};

export const ENGINE_STATE_LABELS: Record<EngineState, string> = {
  stopped: "Stopped",
  starting: "Starting",
  ready: "Ready",
  busy: "Busy",
  draining: "Draining",
  error: "Error",
};

export const PIPELINE_STAGE_LABELS: Record<PipelineStage, string> = {
  queued: "Queued",
  session_acquire: "Acquire Session",
  navigate: "Navigate",
  extract: "Extract",
  normalize: "Normalize",
  validate: "Validate",
  persist: "Persist",
  complete: "Complete",
};

export const VALIDATION_CHECK_LABELS: Record<ValidationCheck, string> = {
  required_fields: "Required Fields",
  phone_format: "Phone Format",
  email_format: "Email Format",
  website_reachable: "Website Reachable",
  duplicate_company: "Duplicate Company",
  geo_match: "Geo Match",
  rating_threshold: "Rating Threshold",
  industry_match: "Industry Match",
};

export const DEFAULT_VIEWPORT = { width: 1440, height: 900 } as const;

export const DEFAULT_USER_AGENT =
  "ClientScopeAI-ResearchBot/0.1 (architecture-stub; no-automation)";
