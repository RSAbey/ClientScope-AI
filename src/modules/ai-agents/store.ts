import type {
  AgentEvent,
  AgentFrameworkState,
  AgentInstance,
  AgentMemoryEntry,
  AgentObservation,
  AgentPlan,
  AgentTask,
} from "@/types/ai-agents";

function now() {
  return new Date().toISOString();
}

function id(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

class AiAgentStore {
  agents: AgentInstance[] = [];
  tasks: AgentTask[] = [];
  plans: AgentPlan[] = [];
  memory: AgentMemoryEntry[] = [];
  observations: AgentObservation[] = [];
  events: AgentEvent[] = [];
  framework: AgentFrameworkState = {
    status: "stopped",
    registeredAgents: 0,
    runningAgents: 0,
    queuedTasks: 0,
    lastError: null,
    updatedAt: now(),
  };
  bootstrapped = false;

  createId(prefix: string) {
    return id(prefix);
  }

  stamp() {
    return now();
  }
}

const globalKey = "__clientscope_ai_agents_store__";

export function getAgentStore(): AiAgentStore {
  const g = globalThis as typeof globalThis & {
    [globalKey]?: AiAgentStore;
  };
  if (!g[globalKey]) {
    g[globalKey] = new AiAgentStore();
  }
  return g[globalKey];
}
