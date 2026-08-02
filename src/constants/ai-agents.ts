import type { AgentKind, AgentStatus, MemoryScope } from "@/types/ai-agents";

export const AGENT_KIND_LABELS: Record<AgentKind, string> = {
  core: "Core Agent",
  sales: "Sales Agent",
  research: "Research Agent",
  proposal: "Proposal Agent",
  email: "Email Agent",
  ceo: "CEO Agent",
};

export const AGENT_STATUS_LABELS: Record<AgentStatus, string> = {
  idle: "Idle",
  configuring: "Configuring",
  planning: "Planning",
  running: "Running",
  observing: "Observing",
  paused: "Paused",
  completed: "Completed",
  failed: "Failed",
  cancelled: "Cancelled",
};

export const MEMORY_SCOPE_LABELS: Record<MemoryScope, string> = {
  short: "Short-term",
  working: "Working",
  long: "Long-term",
  episodic: "Episodic",
};

export const DEFAULT_AGENT_SETTINGS = {
  maxConcurrentTasks: 2,
  planningEnabled: true,
  observationEnabled: true,
  memoryEnabled: true,
  browserAccessEnabled: false,
  llmProvider: "none" as const,
  temperature: 0.4,
  maxTokens: 4096,
};
