/** ClientScope AI — Enterprise AI Agent Framework (Sprint 04). Architecture only. */

export const AGENT_KINDS = [
  "core",
  "sales",
  "research",
  "proposal",
  "email",
  "ceo",
] as const;
export type AgentKind = (typeof AGENT_KINDS)[number];

export const AGENT_STATUSES = [
  "idle",
  "configuring",
  "planning",
  "running",
  "observing",
  "paused",
  "completed",
  "failed",
  "cancelled",
] as const;
export type AgentStatus = (typeof AGENT_STATUSES)[number];

export const AGENT_TASK_STATUSES = [
  "queued",
  "claimed",
  "planning",
  "executing",
  "observing",
  "completed",
  "failed",
  "cancelled",
] as const;
export type AgentTaskStatus = (typeof AGENT_TASK_STATUSES)[number];

export const AGENT_EVENT_TYPES = [
  "agent.registered",
  "agent.started",
  "agent.paused",
  "agent.resumed",
  "agent.stopped",
  "agent.error",
  "task.enqueued",
  "task.claimed",
  "task.planning",
  "task.executing",
  "task.observing",
  "task.completed",
  "task.failed",
  "memory.written",
  "memory.read",
  "plan.created",
  "plan.updated",
  "observation.recorded",
  "browser.requested",
  "log.debug",
  "log.info",
  "log.warn",
  "log.error",
] as const;
export type AgentEventType = (typeof AGENT_EVENT_TYPES)[number];

export const MEMORY_SCOPES = ["short", "working", "long", "episodic"] as const;
export type MemoryScope = (typeof MEMORY_SCOPES)[number];

export const LOG_LEVELS = ["debug", "info", "warn", "error"] as const;
export type AgentLogLevel = (typeof LOG_LEVELS)[number];

export interface AgentSettings {
  maxConcurrentTasks: number;
  planningEnabled: boolean;
  observationEnabled: boolean;
  memoryEnabled: boolean;
  browserAccessEnabled: boolean;
  /** Future LLM provider slot — unused in Sprint 04. */
  llmProvider: "none" | "gemini" | "openai" | "custom";
  temperature: number;
  maxTokens: number;
}

export interface AgentConfiguration {
  kind: AgentKind;
  name: string;
  description: string;
  version: string;
  capabilities: string[];
  settings: AgentSettings;
}

export interface AgentMetrics {
  tasksQueued: number;
  tasksRunning: number;
  tasksCompleted: number;
  tasksFailed: number;
  memoryEntries: number;
  eventsEmitted: number;
  averageTaskDurationMs: number | null;
  lastActiveAt: string | null;
}

export interface AgentInstance {
  id: string;
  kind: AgentKind;
  name: string;
  status: AgentStatus;
  configuration: AgentConfiguration;
  metrics: AgentMetrics;
  currentTaskId: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
  startedAt: string | null;
  stoppedAt: string | null;
}

export interface AgentMemoryEntry {
  id: string;
  agentId: string;
  scope: MemoryScope;
  key: string;
  value: Record<string, unknown> | string | number | boolean | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  expiresAt: string | null;
}

export interface AgentPlanStep {
  id: string;
  title: string;
  status: "pending" | "running" | "completed" | "failed" | "skipped";
  tool: string | null;
  input: Record<string, unknown> | null;
  output: Record<string, unknown> | null;
}

export interface AgentPlan {
  id: string;
  agentId: string;
  taskId: string;
  goal: string;
  steps: AgentPlanStep[];
  createdAt: string;
  updatedAt: string;
}

export interface AgentObservation {
  id: string;
  agentId: string;
  taskId: string;
  stepId: string | null;
  summary: string;
  data: Record<string, unknown> | null;
  success: boolean;
  createdAt: string;
}

export interface AgentTask {
  id: string;
  agentId: string;
  agentKind: AgentKind;
  title: string;
  input: Record<string, unknown>;
  status: AgentTaskStatus;
  priority: number;
  planId: string | null;
  result: Record<string, unknown> | null;
  errorMessage: string | null;
  attempts: number;
  maxAttempts: number;
  createdAt: string;
  updatedAt: string;
  claimedAt: string | null;
  completedAt: string | null;
  durationMs: number | null;
}

export interface AgentEvent {
  id: string;
  type: AgentEventType;
  agentId: string | null;
  taskId: string | null;
  level: AgentLogLevel;
  message: string;
  payload: Record<string, unknown> | null;
  createdAt: string;
}

export interface AgentFrameworkState {
  status: "stopped" | "ready" | "busy" | "error";
  registeredAgents: number;
  runningAgents: number;
  queuedTasks: number;
  lastError: string | null;
  updatedAt: string;
}

export interface EnqueueAgentTaskInput {
  agentId?: string;
  agentKind?: AgentKind;
  title: string;
  input?: Record<string, unknown>;
  priority?: number;
}

/**
 * Interface-only bridge to Browser Manager.
 * No Playwright / no session implementation in this sprint.
 */
export interface BrowserCapabilityPort {
  readonly name: string;
  isAvailable(): boolean;
  requestSession(purpose: string): Promise<{ accepted: boolean; reason: string }>;
  requestNavigation(
    sessionRef: string,
    url: string
  ): Promise<{ accepted: boolean; reason: string }>;
}

export interface AgentDefinition {
  kind: AgentKind;
  createConfiguration(): AgentConfiguration;
  /** Architecture hook for future LLM / tool wiring. */
  describe(): string;
}

export interface AgentFrameworkMetrics {
  frameworkStatus: AgentFrameworkState["status"];
  agentsTotal: number;
  agentsRunning: number;
  agentsIdle: number;
  tasksQueued: number;
  tasksRunning: number;
  tasksCompleted: number;
  tasksFailed: number;
  memoryEntries: number;
  eventCount: number;
  errorCount: number;
  browserBridgeAvailable: boolean;
}
