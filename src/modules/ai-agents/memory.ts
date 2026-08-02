import { AgentEventBus } from "@/modules/ai-agents/events";
import { getAgentStore } from "@/modules/ai-agents/store";
import type { AgentMemoryEntry, MemoryScope } from "@/types/ai-agents";

/** Agent memory store — short / working / long / episodic scopes. */
export class AgentMemory {
  static list(agentId?: string): AgentMemoryEntry[] {
    const entries = getAgentStore().memory;
    const filtered = agentId
      ? entries.filter((e) => e.agentId === agentId)
      : entries;
    return [...filtered].sort(
      (a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)
    );
  }

  static write(input: {
    agentId: string;
    scope: MemoryScope;
    key: string;
    value: AgentMemoryEntry["value"];
    tags?: string[];
    expiresAt?: string | null;
  }): AgentMemoryEntry {
    const store = getAgentStore();
    const existing = store.memory.find(
      (e) =>
        e.agentId === input.agentId &&
        e.scope === input.scope &&
        e.key === input.key
    );
    const stamp = store.stamp();

    if (existing) {
      existing.value = input.value;
      existing.tags = input.tags ?? existing.tags;
      existing.expiresAt = input.expiresAt ?? existing.expiresAt;
      existing.updatedAt = stamp;
      AgentEventBus.emit({
        type: "memory.written",
        message: `Memory updated: ${input.scope}/${input.key}`,
        agentId: input.agentId,
        payload: { scope: input.scope, key: input.key },
      });
      return existing;
    }

    const entry: AgentMemoryEntry = {
      id: store.createId("mem"),
      agentId: input.agentId,
      scope: input.scope,
      key: input.key,
      value: input.value,
      tags: input.tags ?? [],
      createdAt: stamp,
      updatedAt: stamp,
      expiresAt: input.expiresAt ?? null,
    };
    store.memory.unshift(entry);
    AgentEventBus.emit({
      type: "memory.written",
      message: `Memory written: ${input.scope}/${input.key}`,
      agentId: input.agentId,
      payload: { scope: input.scope, key: input.key },
    });
    return entry;
  }

  static read(
    agentId: string,
    key: string,
    scope?: MemoryScope
  ): AgentMemoryEntry | null {
    const entry =
      getAgentStore().memory.find(
        (e) =>
          e.agentId === agentId &&
          e.key === key &&
          (!scope || e.scope === scope)
      ) ?? null;
    if (entry) {
      AgentEventBus.emit({
        type: "memory.read",
        message: `Memory read: ${entry.scope}/${entry.key}`,
        agentId,
        payload: { scope: entry.scope, key: entry.key },
        level: "debug",
      });
    }
    return entry;
  }

  static delete(id: string): boolean {
    const store = getAgentStore();
    const before = store.memory.length;
    store.memory = store.memory.filter((e) => e.id !== id);
    return store.memory.length < before;
  }
}
