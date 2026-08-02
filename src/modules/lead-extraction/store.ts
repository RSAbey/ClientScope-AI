import type { LeadExtractionRun } from "@/types/lead-extraction";

function now() {
  return new Date().toISOString();
}

function id(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

class LeadExtractionStore {
  runs: LeadExtractionRun[] = [];
  currentRunId: string | null = null;

  createId(prefix: string) {
    return id(prefix);
  }

  stamp() {
    return now();
  }
}

const globalKey = "__clientscope_lead_extraction_store__";

export function getLeadExtractionStore(): LeadExtractionStore {
  const g = globalThis as typeof globalThis & {
    [globalKey]?: LeadExtractionStore;
  };
  if (!g[globalKey]) {
    g[globalKey] = new LeadExtractionStore();
  }
  return g[globalKey];
}
