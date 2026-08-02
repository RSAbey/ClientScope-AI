import { DEFAULT_USER_AGENT, DEFAULT_VIEWPORT } from "@/constants/browser-research";
import { BrowserEventBus } from "@/modules/browser-research/events";
import { PlaywrightAdapter } from "@/modules/browser-research/playwright-adapter";
import { getBrowserStore } from "@/modules/browser-research/store";
import type {
  BrowserAdapterContract,
  BrowserSession,
  BrowserSessionStatus,
  CreateSessionInput,
} from "@/types/browser-research";

/**
 * Browser Manager — session lifecycle facade.
 * Sprint 05: PlaywrightAdapter is the default ready adapter.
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

  static getPlaywrightAdapter(): PlaywrightAdapter | null {
    const adapter = BrowserManager.adapter;
    if (adapter instanceof PlaywrightAdapter) return adapter;
    if (adapter?.name === "playwright-adapter") {
      return PlaywrightAdapter.getShared();
    }
    return null;
  }

  static ensurePlaywrightRegistered(): PlaywrightAdapter {
    const existing = BrowserManager.getPlaywrightAdapter();
    if (existing) {
      BrowserManager.registerAdapter(existing);
      return existing;
    }
    const adapter = PlaywrightAdapter.getShared();
    BrowserManager.registerAdapter(adapter);
    return adapter;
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
      ["launching", "running", "navigating", "paused", "idle"].includes(s.status)
    );
  }

  static async createSession(input: CreateSessionInput = {}): Promise<BrowserSession> {
    const store = getBrowserStore();
    const { BrowserHealthDiagnostics } = await import(
      "@/modules/browser-research/browser-health"
    );
    BrowserHealthDiagnostics.assertHealthy();

    const adapter = BrowserManager.ensurePlaywrightRegistered();

    const active = BrowserManager.listRunning().filter((s) => s.status !== "closed").length;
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
      pageTitle: null,
      screenshotDataUrl: null,
      htmlPreview: null,
      browserRunning: false,
      userAgent: DEFAULT_USER_AGENT,
      viewport: { ...DEFAULT_VIEWPORT },
      adapterName: adapter.name,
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

    try {
      if (adapter.createSession) {
        await adapter.createSession(session.id);
      } else if (adapter.ready) {
        await adapter.launch();
      }

      session.browserRunning = adapter.getStatus?.().running ?? adapter.ready;
      session.status = "idle";
      session.startedAt = store.stamp();
      session.lastActivityAt = session.startedAt;
      session.updatedAt = session.startedAt;
      store.engine.activeSessions = BrowserManager.listRunning().length;
      store.engine.updatedAt = store.stamp();

      BrowserEventBus.emit({
        type: "session.started",
        message: `Session ready via ${adapter.name}: ${session.label}`,
        sessionId: session.id,
      });

      if (input.targetUrl) {
        await BrowserManager.openUrl(session.id, input.targetUrl);
      }

      return session;
    } catch (error) {
      session.status = "error";
      session.errorMessage =
        error instanceof Error ? error.message : "Adapter session create failed";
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

  static async syncSessionMeta(sessionId: string): Promise<BrowserSession | null> {
    const adapter = BrowserManager.getAdapter();
    const session = BrowserManager.getSession(sessionId);
    if (!adapter || !session) return session;

    try {
      const currentUrl = adapter.getCurrentUrl
        ? await adapter.getCurrentUrl(sessionId)
        : session.currentUrl;
      const pageTitle = adapter.getPageTitle
        ? await adapter.getPageTitle(sessionId)
        : session.pageTitle;
      const status = adapter.getStatus?.();
      return BrowserManager.setStatus(sessionId, session.status === "navigating" ? "running" : session.status, {
        currentUrl: currentUrl || session.currentUrl,
        pageTitle: pageTitle || session.pageTitle,
        browserRunning: status?.running ?? session.browserRunning,
        errorMessage: null,
      });
    } catch {
      return session;
    }
  }

  static async openUrl(sessionId: string, url: string): Promise<BrowserSession | null> {
    const adapter = BrowserManager.ensurePlaywrightRegistered();
    BrowserManager.setStatus(sessionId, "navigating", { targetUrl: url });
    BrowserEventBus.emit({
      type: "navigation.requested",
      message: `Open URL → ${url}`,
      sessionId,
      payload: { url },
    });
    await adapter.navigate(sessionId, url);
    const screenshot = adapter.screenshot
      ? await adapter.screenshot(sessionId)
      : null;
    const html = adapter.getHtml ? await adapter.getHtml(sessionId) : null;
    await BrowserManager.syncSessionMeta(sessionId);
    return BrowserManager.setStatus(sessionId, "running", {
      screenshotDataUrl: screenshot,
      htmlPreview: html ? html.slice(0, 4000) : null,
      browserRunning: true,
    });
  }

  static async reload(sessionId: string): Promise<BrowserSession | null> {
    const adapter = BrowserManager.ensurePlaywrightRegistered();
    if (!adapter.reload) throw new Error("Adapter does not support reload");
    BrowserManager.setStatus(sessionId, "navigating");
    await adapter.reload(sessionId);
    return BrowserManager.refreshPreview(sessionId);
  }

  static async goBack(sessionId: string): Promise<BrowserSession | null> {
    const adapter = BrowserManager.ensurePlaywrightRegistered();
    if (!adapter.goBack) throw new Error("Adapter does not support goBack");
    BrowserManager.setStatus(sessionId, "navigating");
    await adapter.goBack(sessionId);
    return BrowserManager.refreshPreview(sessionId);
  }

  static async goForward(sessionId: string): Promise<BrowserSession | null> {
    const adapter = BrowserManager.ensurePlaywrightRegistered();
    if (!adapter.goForward) throw new Error("Adapter does not support goForward");
    BrowserManager.setStatus(sessionId, "navigating");
    await adapter.goForward(sessionId);
    return BrowserManager.refreshPreview(sessionId);
  }

  static async refreshPreview(sessionId: string): Promise<BrowserSession | null> {
    const adapter = BrowserManager.ensurePlaywrightRegistered();
    await BrowserManager.syncSessionMeta(sessionId);
    const screenshot = adapter.screenshot
      ? await adapter.screenshot(sessionId)
      : null;
    const html = adapter.getHtml ? await adapter.getHtml(sessionId) : null;
    return BrowserManager.setStatus(sessionId, "running", {
      screenshotDataUrl: screenshot,
      htmlPreview: html ? html.slice(0, 4000) : null,
      browserRunning: adapter.getStatus?.().running ?? true,
    });
  }

  static async captureScreenshot(sessionId: string): Promise<BrowserSession | null> {
    const adapter = BrowserManager.ensurePlaywrightRegistered();
    if (!adapter.screenshot) throw new Error("Adapter does not support screenshot");
    const screenshot = await adapter.screenshot(sessionId);
    return BrowserManager.setStatus(sessionId, BrowserManager.getSession(sessionId)?.status ?? "running", {
      screenshotDataUrl: screenshot,
    });
  }

  static async captureHtml(sessionId: string): Promise<BrowserSession | null> {
    const adapter = BrowserManager.ensurePlaywrightRegistered();
    if (!adapter.getHtml) throw new Error("Adapter does not support getHtml");
    const html = await adapter.getHtml(sessionId);
    return BrowserManager.setStatus(sessionId, BrowserManager.getSession(sessionId)?.status ?? "running", {
      htmlPreview: html.slice(0, 4000),
    });
  }

  /** Full page HTML via BrowserManager (never call Playwright from agents). */
  static async readHtml(sessionId: string): Promise<string> {
    const adapter = BrowserManager.ensurePlaywrightRegistered();
    if (!adapter.getHtml) throw new Error("Adapter does not support getHtml");
    const html = await adapter.getHtml(sessionId);
    BrowserManager.setStatus(sessionId, BrowserManager.getSession(sessionId)?.status ?? "running", {
      htmlPreview: html.slice(0, 4000),
    });
    return html;
  }

  static async readPageInfo(sessionId: string): Promise<{
    url: string;
    title: string;
  }> {
    const adapter = BrowserManager.ensurePlaywrightRegistered();
    const url = adapter.getCurrentUrl
      ? await adapter.getCurrentUrl(sessionId)
      : BrowserManager.getSession(sessionId)?.currentUrl || "";
    const title = adapter.getPageTitle
      ? await adapter.getPageTitle(sessionId)
      : BrowserManager.getSession(sessionId)?.pageTitle || "";
    BrowserManager.setStatus(sessionId, BrowserManager.getSession(sessionId)?.status ?? "running", {
      currentUrl: url,
      pageTitle: title,
    });
    return { url, title };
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
    const adapter = BrowserManager.getAdapter();
    if (adapter?.ready) {
      try {
        if (adapter.destroySession) {
          await adapter.destroySession(id);
        } else {
          await adapter.close(id);
        }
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
      browserRunning: adapter?.getStatus?.().running ?? false,
      screenshotDataUrl: null,
    });
    BrowserEventBus.emit({
      type: "session.closed",
      message: `Session closed: ${session.label}`,
      sessionId: id,
    });
    return closed;
  }

  static async closeBrowser(): Promise<void> {
    const adapter = BrowserManager.getAdapter();
    if (adapter?.closeBrowser) {
      await adapter.closeBrowser();
    }
    const store = getBrowserStore();
    for (const session of store.sessions) {
      if (session.status !== "closed") {
        BrowserManager.setStatus(session.id, "closed", {
          closedAt: store.stamp(),
          browserRunning: false,
        });
      } else {
        BrowserManager.setStatus(session.id, "closed", { browserRunning: false });
      }
    }
  }

  static getBrowserStatus() {
    const adapter = BrowserManager.getAdapter();
    return (
      adapter?.getStatus?.() ?? {
        running: false,
        browserConnected: false,
        sessionCount: 0,
        adapterName: adapter?.name ?? "none",
      }
    );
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

  getStatus() {
    return {
      running: false,
      browserConnected: false,
      sessionCount: 0,
      adapterName: this.name,
    };
  }
}
