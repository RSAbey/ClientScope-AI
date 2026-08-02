import { BrowserEventBus } from "@/modules/browser-research/events";
import { BrowserManager } from "@/modules/browser-research/browser-manager";
import { BrowserQueue } from "@/modules/browser-research/queue";
import { getBrowserStore } from "@/modules/browser-research/store";
import type { BrowserEngineState, EngineState } from "@/types/browser-research";

/**
 * Browser State — authoritative engine state machine.
 */
export class BrowserStateService {
  static get(): BrowserEngineState {
    const store = getBrowserStore();
    store.engine.activeSessions = BrowserManager.listRunning().length;
    store.engine.queuedTasks = BrowserQueue.depth();
    store.engine.adapterRegistered = Boolean(store.registeredAdapter);
    store.engine.adapterName = store.registeredAdapter;
    return { ...store.engine };
  }

  static setState(state: EngineState, lastError: string | null = null): BrowserEngineState {
    const store = getBrowserStore();
    store.engine.state = state;
    store.engine.lastError = lastError;
    store.engine.updatedAt = store.stamp();
    if (state === "ready" && !store.engine.startedAt) {
      store.engine.startedAt = store.stamp();
    }
    BrowserEventBus.emit({
      type: "engine.state.changed",
      message: `Engine state → ${state}`,
      level: state === "error" ? "error" : "info",
      payload: { state, lastError },
    });
    return BrowserStateService.get();
  }

  static setMaxSessions(max: number): BrowserEngineState {
    const store = getBrowserStore();
    store.engine.maxSessions = Math.max(1, Math.min(20, max));
    store.engine.updatedAt = store.stamp();
    return BrowserStateService.get();
  }

  static start(): BrowserEngineState {
    BrowserStateService.setState("starting");
    // Architecture only — marks engine ready for future workers.
    return BrowserStateService.setState("ready");
  }

  static stop(): BrowserEngineState {
    BrowserStateService.setState("draining");
    return BrowserStateService.setState("stopped");
  }
}
