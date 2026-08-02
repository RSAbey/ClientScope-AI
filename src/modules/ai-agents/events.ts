import { getAgentStore } from "@/modules/ai-agents/store";
import type {
  AgentEvent,
  AgentEventType,
  AgentLogLevel,
} from "@/types/ai-agents";

type Listener = (event: AgentEvent) => void;
const listeners = new Set<Listener>();

function levelForType(type: AgentEventType): AgentLogLevel {
  if (type.startsWith("log.")) return type.replace("log.", "") as AgentLogLevel;
  if (type.includes("error") || type.includes("failed")) return "error";
  if (type.includes("warn")) return "warn";
  return "info";
}

/** Reusable agent event bus — supports unlimited agent emitters. */
export class AgentEventBus {
  static emit(input: {
    type: AgentEventType;
    message: string;
    agentId?: string | null;
    taskId?: string | null;
    payload?: Record<string, unknown> | null;
    level?: AgentLogLevel;
  }): AgentEvent {
    const store = getAgentStore();
    const event: AgentEvent = {
      id: store.createId("aevt"),
      type: input.type,
      agentId: input.agentId ?? null,
      taskId: input.taskId ?? null,
      level: input.level ?? levelForType(input.type),
      message: input.message,
      payload: input.payload ?? null,
      createdAt: store.stamp(),
    };
    store.events.unshift(event);
    if (store.events.length > 800) store.events.length = 800;
    listeners.forEach((listener) => {
      try {
        listener(event);
      } catch {
        /* ignore */
      }
    });
    return event;
  }

  static subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  static list(limit = 100): AgentEvent[] {
    return getAgentStore().events.slice(0, limit);
  }

  static listErrors(limit = 50): AgentEvent[] {
    return getAgentStore()
      .events.filter((e) => e.level === "error")
      .slice(0, limit);
  }

  static listByAgent(agentId: string, limit = 50): AgentEvent[] {
    return getAgentStore()
      .events.filter((e) => e.agentId === agentId)
      .slice(0, limit);
  }

  static clear(): void {
    getAgentStore().events = [];
  }
}
