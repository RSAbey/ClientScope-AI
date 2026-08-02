import type {
  ResearchAgentRun,
  ResearchMemoryEntry,
} from "@/types/research-agent";

function now() {
  return new Date().toISOString();
}

function id(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

class ResearchAgentStore {
  runs: ResearchAgentRun[] = [];
  memory: ResearchMemoryEntry[] = [];
  currentRunId: string | null = null;

  createId(prefix: string) {
    return id(prefix);
  }

  stamp() {
    return now();
  }
}

const globalKey = "__clientscope_research_agent_store__";

export function getResearchAgentStore(): ResearchAgentStore {
  const g = globalThis as typeof globalThis & {
    [globalKey]?: ResearchAgentStore;
  };
  if (!g[globalKey]) {
    g[globalKey] = new ResearchAgentStore();
  }
  return g[globalKey];
}
