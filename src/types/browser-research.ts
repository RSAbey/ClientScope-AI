/** ClientScope AI — Browser Research Infrastructure (Sprint 03). Architecture only. */

export const BROWSER_SESSION_STATUSES = [
  "idle",
  "launching",
  "running",
  "paused",
  "navigating",
  "closing",
  "closed",
  "error",
] as const;
export type BrowserSessionStatus = (typeof BROWSER_SESSION_STATUSES)[number];

export const BROWSER_QUEUE_STATUSES = [
  "pending",
  "claimed",
  "running",
  "completed",
  "failed",
  "cancelled",
] as const;
export type BrowserQueueStatus = (typeof BROWSER_QUEUE_STATUSES)[number];

export const BROWSER_EVENT_TYPES = [
  "session.created",
  "session.started",
  "session.paused",
  "session.resumed",
  "session.closed",
  "session.error",
  "navigation.requested",
  "navigation.started",
  "navigation.completed",
  "navigation.failed",
  "pipeline.stage.started",
  "pipeline.stage.completed",
  "pipeline.stage.failed",
  "validation.started",
  "validation.passed",
  "validation.failed",
  "dispatcher.enqueued",
  "dispatcher.dispatched",
  "engine.state.changed",
  "log.debug",
  "log.info",
  "log.warn",
  "log.error",
] as const;
export type BrowserEventType = (typeof BROWSER_EVENT_TYPES)[number];

export const PIPELINE_STAGES = [
  "queued",
  "session_acquire",
  "navigate",
  "extract",
  "normalize",
  "validate",
  "persist",
  "complete",
] as const;
export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export const VALIDATION_CHECKS = [
  "required_fields",
  "phone_format",
  "email_format",
  "website_reachable",
  "duplicate_company",
  "geo_match",
  "rating_threshold",
  "industry_match",
] as const;
export type ValidationCheck = (typeof VALIDATION_CHECKS)[number];

export const ENGINE_STATES = [
  "stopped",
  "starting",
  "ready",
  "busy",
  "draining",
  "error",
] as const;
export type EngineState = (typeof ENGINE_STATES)[number];

export const LOG_LEVELS = ["debug", "info", "warn", "error"] as const;
export type LogLevel = (typeof LOG_LEVELS)[number];

/** Future Playwright/automation adapters plug into this interface. */
export interface BrowserAdapterStatus {
  running: boolean;
  browserConnected: boolean;
  sessionCount: number;
  adapterName: string;
}

export interface BrowserAdapterContract {
  readonly name: string;
  readonly ready: boolean;
  /** Launch shared browser process (and optionally create a session). */
  launch(): Promise<{ sessionId: string }>;
  /** Close a session's page/context. */
  close(sessionId: string): Promise<void>;
  /** Navigate session to URL. */
  navigate(sessionId: string, url: string): Promise<void>;
  /** Create an isolated page session bound to a known session id. */
  createSession?(sessionId: string): Promise<void>;
  /** Destroy session resources without necessarily closing the browser. */
  destroySession?(sessionId: string): Promise<void>;
  /** Close the entire browser process. */
  closeBrowser?(): Promise<void>;
  reload?(sessionId: string): Promise<void>;
  goBack?(sessionId: string): Promise<void>;
  goForward?(sessionId: string): Promise<void>;
  getCurrentUrl?(sessionId: string): Promise<string>;
  getPageTitle?(sessionId: string): Promise<string>;
  screenshot?(sessionId: string): Promise<string>;
  getHtml?(sessionId: string): Promise<string>;
  getStatus?(): BrowserAdapterStatus;
}

export interface BrowserSession {
  id: string;
  label: string;
  status: BrowserSessionStatus;
  jobId: string | null;
  pipelineRunId: string | null;
  currentUrl: string | null;
  targetUrl: string | null;
  pageTitle: string | null;
  /** data:image/png;base64,... preview from last screenshot */
  screenshotDataUrl: string | null;
  /** Truncated HTML snapshot for inspection */
  htmlPreview: string | null;
  browserRunning: boolean;
  userAgent: string | null;
  viewport: { width: number; height: number };
  /** Adapter slot — null until a real browser adapter is registered. */
  adapterName: string | null;
  errorMessage: string | null;
  startedAt: string | null;
  lastActivityAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BrowserEvent {
  id: string;
  type: BrowserEventType;
  sessionId: string | null;
  pipelineRunId: string | null;
  level: LogLevel;
  message: string;
  payload: Record<string, unknown> | null;
  createdAt: string;
}

export interface BrowserQueueItem {
  id: string;
  jobId: string | null;
  sessionId: string | null;
  status: BrowserQueueStatus;
  priority: number;
  action: "navigate" | "research" | "validate" | "close_session";
  targetUrl: string | null;
  attempts: number;
  maxAttempts: number;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
  claimedAt: string | null;
  completedAt: string | null;
}

export interface BrowserEngineState {
  state: EngineState;
  maxSessions: number;
  activeSessions: number;
  queuedTasks: number;
  adapterRegistered: boolean;
  adapterName: string | null;
  lastError: string | null;
  startedAt: string | null;
  updatedAt: string;
}

export interface NavigationRequest {
  sessionId: string;
  url: string;
  waitUntil?: "load" | "domcontentloaded" | "networkidle";
  timeoutMs?: number;
}

export interface NavigationResult {
  ok: boolean;
  sessionId: string;
  url: string;
  durationMs: number;
  error: string | null;
  /** false when a real adapter performed navigation */
  stub: boolean;
}

export interface PipelineStageResult {
  stage: PipelineStage;
  status: "pending" | "running" | "completed" | "failed" | "skipped";
  startedAt: string | null;
  completedAt: string | null;
  message: string | null;
  error: string | null;
}

export interface ResearchPipelineRun {
  id: string;
  jobId: string | null;
  sessionId: string | null;
  status: "pending" | "running" | "completed" | "failed" | "cancelled";
  currentStage: PipelineStage;
  stages: PipelineStageResult[];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface ValidationResult {
  check: ValidationCheck;
  passed: boolean;
  message: string;
  scoreDelta: number;
}

export interface LeadValidationRun {
  id: string;
  leadId: string | null;
  companyName: string;
  status: "pending" | "running" | "passed" | "failed";
  results: ValidationResult[];
  totalScore: number;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface DispatchRequest {
  jobId: string;
  targetUrl?: string | null;
  priority?: number;
  label?: string;
}

export interface ResearchEngineMetrics {
  engineState: EngineState;
  sessionsTotal: number;
  sessionsRunning: number;
  sessionsIdle: number;
  sessionsError: number;
  queueDepth: number;
  pipelineRunsActive: number;
  pipelineRunsCompleted: number;
  validationRuns: number;
  errorCount: number;
  eventCount: number;
  adapterReady: boolean;
}

export interface CreateSessionInput {
  label?: string;
  jobId?: string | null;
  targetUrl?: string | null;
}
