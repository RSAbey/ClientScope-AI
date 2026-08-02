import { DEFAULT_USER_AGENT, DEFAULT_VIEWPORT } from "@/constants/browser-research";
import { BrowserEventBus } from "@/modules/browser-research/events";
import { getBrowserStore } from "@/modules/browser-research/store";
import type {
  BrowserAdapterContract,
  BrowserSession,
  BrowserSessionStatus,
  CreateSessionInput,
} from "@/types/browser-research";

/**
 * Browser Manager — session lifecycle facade.
 * Real Playwright/Puppeteer adapters register here later.
 */
export class BrowserManager {
  private static adapter: BrowserAdapterContract | null = null;

  static registerAdapter(adapter: BrowserAdapterContract): void {
    BrowserManager.adapter = adapter;
    const store = getBrowserStore();
    store.registeredAdapter = adapter.name;
    store.engine.adapterRegistered = adapter.ready;
    store.engine.adapterName = adapter.name;
    store.engine.updatedAt = store.stamp();
    BrowserEventBus.emit({
      type: "engine.state.changed",
      message: `Browser adapter registered: ${adapter.name} (ready=${adapter.ready})`,
      payload: { adapter: adapter.name, ready: adapter.ready },
    });
  }

  static getAdapter(): BrowserAdapterContract | null {
    return BrowserManager.adapter;
  }

  static listSessions(): BrowserSession[] {
    return [...getBrowserStore().sessions].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
    );
  }

  static getSession(id: string): BrowserSession | null {
    return getBrowserStore().sessions.find((s) => s.id === id) ?? null;
  }

  static listRunning(): BrowserSession[] {
    return BrowserManager.listSessions().filter((s) =>
      ["launching", "running", "navigating", "paused"].includes(s.status)
    );
  }

  static async createSession(input: CreateSessionInput = {}): Promise<BrowserSession> {
    const store = getBrowserStore();
    const active = BrowserManager.listRunning().length;
    if (active >= store.engine.maxSessions) {
      throw new Error(
        `Max sessions reached (${store.engine.maxSessions}). Close a session or raise the limit.`
      );
    }

    const stamp = store.stamp();
    const session: BrowserSession = {
      id: store.createId("sess"),
      label: input.label?.trim() || `Session ${store.sessions.length + 1}`,
      status: "launching",
      jobId: input.jobId ?? null,
      pipelineRunId: null,
      currentUrl: null,
      targetUrl: input.targetUrl ?? null,
      userAgent: DEFAULT_USER_AGENT,
      viewport: { ...DEFAULT_VIEWPORT },
      adapterName: store.registeredAdapter,
      errorMessage: null,
      startedAt: null,
      lastActivityAt: stamp,
      closedAt: null,
      createdAt: stamp,
      updatedAt: stamp,
    };

    store.sessions.unshift(session);
    BrowserEventBus.emit({
      type: "session.created",
      message: `Browser session created: ${session.label}`,
      sessionId: session.id,
      payload: { jobId: session.jobId, targetUrl: session.targetUrl },
    });

    // Architecture stub — no real browser launch.
    if (BrowserManager.adapter?.ready) {
      try {
        await BrowserManager.adapter.launch();
      } catch (error) {
        session.status = "error";
        session.errorMessage =
          error instanceof Error ? error.message : "Adapter launch failed";
        session.updatedAt = store.stamp();
        BrowserEventBus.emit({
          type: "session.error",
          level: "error",
          message: session.errorMessage,
          sessionId: session.id,
        });
        throw error;
      }
    }

    session.status = "idle";
    session.startedAt = store.stamp();
    session.lastActivityAt = session.startedAt;
    session.updatedAt = session.startedAt;
    store.engine.activeSessions = BrowserManager.listRunning().length;
    store.engine.updatedAt = store.stamp();

    BrowserEventBus.emit({
      type: "session.started",
      message: `Session ready (architecture stub — no Playwright). ${session.label}`,
      sessionId: session.id,
    });

    return session;
  }

  static setStatus(
    id: string,
    status: BrowserSessionStatus,
    patch: Partial<BrowserSession> = {}
  ): BrowserSession | null {
    const store = getBrowserStore();
    const session = store.sessions.find((s) => s.id === id);
    if (!session) return null;
    session.status = status;
    Object.assign(session, patch);
    session.lastActivityAt = store.stamp();
    session.updatedAt = store.stamp();
    store.engine.activeSessions = BrowserManager.listRunning().length;
    store.engine.updatedAt = store.stamp();
    return session;
  }

  static async pause(id: string): Promise<BrowserSession | null> {
    const session = BrowserManager.setStatus(id, "paused");
    if (session) {
      BrowserEventBus.emit({
        type: "session.paused",
        message: `Session paused: ${session.label}`,
        sessionId: id,
      });
    }
    return session;
  }

  static async resume(id: string): Promise<BrowserSession | null> {
    const session = BrowserManager.setStatus(id, "running");
    if (session) {
      BrowserEventBus.emit({
        type: "session.resumed",
        message: `Session resumed: ${session.label}`,
        sessionId: id,
      });
    }
    return session;
  }

  static async close(id: string): Promise<BrowserSession | null> {
    const store = getBrowserStore();
    const session = store.sessions.find((s) => s.id === id);
    if (!session) return null;

    BrowserManager.setStatus(id, "closing");
    if (BrowserManager.adapter?.ready) {
      try {
        await BrowserManager.adapter.close(id);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Close failed";
        BrowserManager.setStatus(id, "error", { errorMessage: message });
        BrowserEventBus.emit({
          type: "session.error",
          level: "error",
          message,
          sessionId: id,
        });
        return BrowserManager.getSession(id);
      }
    }

    const closed = BrowserManager.setStatus(id, "closed", {
      closedAt: store.stamp(),
      errorMessage: null,
    });
    BrowserEventBus.emit({
      type: "session.closed",
      message: `Session closed: ${session.label}`,
      sessionId: id,
    });
    return closed;
  }
}

/** Null adapter — documents the plug-in contract without automation. */
export class NullBrowserAdapter implements BrowserAdapterContract {
  readonly name = "null-adapter";
  readonly ready = false;

  async launch() {
    return { sessionId: "null" };
  }

  async navigate() {
    /* no-op */
  }

  async close() {
    /* no-op */
  }
}
