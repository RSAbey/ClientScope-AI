import { getResearchAgentStore } from "@/modules/research-agent/store";
import type { ResearchAgentRun, ResearchMemoryEntry } from "@/types/research-agent";

/** Research Memory — persists intermediate run context. */
export class ResearchMemory {
  static write(run: ResearchAgentRun, key: string, value: unknown): ResearchMemoryEntry {
    const store = getResearchAgentStore();
    const existing = store.memory.find((m) => m.runId === run.id && m.key === key);
    if (existing) {
      existing.value = value;
      return existing;
    }
    const entry: ResearchMemoryEntry = {
      id: store.createId("rmem"),
      runId: run.id,
      key,
      value,
      createdAt: store.stamp(),
    };
    store.memory.unshift(entry);
    return entry;
  }

  static read(runId: string, key: string): unknown {
    return (
      getResearchAgentStore().memory.find((m) => m.runId === runId && m.key === key)
        ?.value ?? null
    );
  }

  static list(runId: string): ResearchMemoryEntry[] {
    return getResearchAgentStore().memory.filter((m) => m.runId === runId);
  }
}
