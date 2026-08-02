import { getBrowserStore } from "@/modules/browser-research/store";
import type {
  BrowserEvent,
  BrowserEventType,
  LogLevel,
} from "@/types/browser-research";

type EventListener = (event: BrowserEvent) => void;

const listeners = new Set<EventListener>();

function levelForType(type: BrowserEventType): LogLevel {
  if (type.startsWith("log.")) {
    return type.replace("log.", "") as LogLevel;
  }
  if (type.includes("error") || type.includes("failed")) return "error";
  if (type.includes("warn")) return "warn";
  return "info";
}

/**
 * Reusable in-process event bus for browser research.
 * Future adapters emit the same event types.
 */
export class BrowserEventBus {
  static emit(input: {
    type: BrowserEventType;
    message: string;
    sessionId?: string | null;
    pipelineRunId?: string | null;
    payload?: Record<string, unknown> | null;
    level?: LogLevel;
  }): BrowserEvent {
    const store = getBrowserStore();
    const event: BrowserEvent = {
      id: store.createId("evt"),
      type: input.type,
      sessionId: input.sessionId ?? null,
      pipelineRunId: input.pipelineRunId ?? null,
      level: input.level ?? levelForType(input.type),
      message: input.message,
      payload: input.payload ?? null,
      createdAt: store.stamp(),
    };
    store.events.unshift(event);
    if (store.events.length > 500) {
      store.events.length = 500;
    }
    listeners.forEach((listener) => {
      try {
        listener(event);
      } catch {
        /* ignore subscriber errors */
      }
    });
    return event;
  }

  static subscribe(listener: EventListener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  static list(limit = 100): BrowserEvent[] {
    return getBrowserStore().events.slice(0, limit);
  }

  static listErrors(limit = 50): BrowserEvent[] {
    return getBrowserStore()
      .events.filter((e) => e.level === "error" || e.type.includes("error") || e.type.includes("failed"))
      .slice(0, limit);
  }

  static listBySession(sessionId: string, limit = 50): BrowserEvent[] {
    return getBrowserStore()
      .events.filter((e) => e.sessionId === sessionId)
      .slice(0, limit);
  }

  static clear(): void {
    getBrowserStore().events = [];
  }
}
