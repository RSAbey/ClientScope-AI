import { DEFAULT_VIEWPORT } from "@/constants/browser-research";
import type {
  BrowserEngineState,
  BrowserEvent,
  BrowserQueueItem,
  BrowserSession,
  LeadValidationRun,
  ResearchPipelineRun,
} from "@/types/browser-research";

function now() {
  return new Date().toISOString();
}

function id(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

class BrowserResearchStore {
  sessions: BrowserSession[] = [];
  events: BrowserEvent[] = [];
  queue: BrowserQueueItem[] = [];
  pipelineRuns: ResearchPipelineRun[] = [];
  validationRuns: LeadValidationRun[] = [];
  engine: BrowserEngineState = {
    state: "stopped",
    maxSessions: 3,
    activeSessions: 0,
    queuedTasks: 0,
    adapterRegistered: false,
    adapterName: null,
    lastError: null,
    startedAt: null,
    updatedAt: now(),
  };
  /** Registered adapter name only — no real automation in Sprint 03. */
  registeredAdapter: string | null = null;
  /** When true, BrowserManager skips health gate (diagnostics only). */
  healthGateBypass = false;
  defaultViewport = { ...DEFAULT_VIEWPORT };

  createId(prefix: string) {
    return id(prefix);
  }

  stamp() {
    return now();
  }
}

const globalKey = "__clientscope_browser_research_store__";

export function getBrowserStore(): BrowserResearchStore {
  const g = globalThis as typeof globalThis & {
    [globalKey]?: BrowserResearchStore;
  };
  if (!g[globalKey]) {
    g[globalKey] = new BrowserResearchStore();
  }
  return g[globalKey];
}
