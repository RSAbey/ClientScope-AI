import type {
  Browser,
  BrowserContext,
  Page,
} from "playwright";

import { BrowserEventBus } from "@/modules/browser-research/events";
import type {
  BrowserAdapterContract,
  BrowserAdapterStatus,
} from "@/types/browser-research";

type SessionHandle = {
  context: BrowserContext;
  page: Page;
};

const globalKey = "__clientscope_playwright_adapter__";

type AdapterGlobal = {
  instance?: PlaywrightAdapter;
};

/**
 * Sprint 05 — first working browser adapter.
 * Controls Chromium only. No Maps / leads / AI.
 */
export class PlaywrightAdapter implements BrowserAdapterContract {
  readonly name = "playwright-adapter";
  ready = true;

  private browser: Browser | null = null;
  private sessions = new Map<string, SessionHandle>();
  private launching: Promise<void> | null = null;

  static getShared(): PlaywrightAdapter {
    const g = globalThis as typeof globalThis & {
      [globalKey]?: AdapterGlobal;
    };
    if (!g[globalKey]) g[globalKey] = {};
    if (!g[globalKey].instance) {
      g[globalKey].instance = new PlaywrightAdapter();
    }
    return g[globalKey].instance;
  }

  private emit(
    type: Parameters<typeof BrowserEventBus.emit>[0]["type"],
    message: string,
    sessionId?: string | null,
    payload?: Record<string, unknown> | null,
    level?: "info" | "warn" | "error" | "debug"
  ) {
    BrowserEventBus.emit({
      type,
      message,
      sessionId: sessionId ?? null,
      payload: payload ?? null,
      level,
    });
  }

  private async ensureBrowser(): Promise<Browser> {
    if (this.browser?.isConnected()) return this.browser;
    if (this.launching) {
      await this.launching;
      if (this.browser?.isConnected()) return this.browser;
    }

    this.launching = (async () => {
      const { chromium } = await import("playwright");
      this.browser = await chromium.launch({
        headless: true,
        args: ["--disable-dev-shm-usage"],
      });
      this.emit("log.info", "Playwright Chromium launched", null, {
        adapter: this.name,
      });
    })();

    try {
      await this.launching;
    } finally {
      this.launching = null;
    }

    if (!this.browser?.isConnected()) {
      throw new Error("Failed to launch Playwright browser");
    }
    return this.browser;
  }

  private getHandle(sessionId: string): SessionHandle {
    const handle = this.sessions.get(sessionId);
    if (!handle) {
      throw new Error(`Playwright session not found: ${sessionId}`);
    }
    return handle;
  }

  getStatus(): BrowserAdapterStatus {
    return {
      running: Boolean(this.browser?.isConnected()),
      browserConnected: Boolean(this.browser?.isConnected()),
      sessionCount: this.sessions.size,
      adapterName: this.name,
    };
  }

  async launch(): Promise<{ sessionId: string }> {
    await this.ensureBrowser();
    const sessionId = `pw_${Math.random().toString(36).slice(2, 10)}`;
    await this.createSession(sessionId);
    this.emit("session.started", `Playwright session launched: ${sessionId}`, sessionId);
    return { sessionId };
  }

  async createSession(sessionId: string): Promise<void> {
    const browser = await this.ensureBrowser();
    if (this.sessions.has(sessionId)) return;

    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36 ClientScopeAI/PlaywrightAdapter",
    });
    const page = await context.newPage();
    this.sessions.set(sessionId, { context, page });

    this.emit(
      "session.created",
      `Playwright page/context created for ${sessionId}`,
      sessionId,
      { viewport: { width: 1440, height: 900 } }
    );
  }

  async destroySession(sessionId: string): Promise<void> {
    const handle = this.sessions.get(sessionId);
    if (!handle) return;
    try {
      await handle.context.close();
    } finally {
      this.sessions.delete(sessionId);
    }
    this.emit("session.closed", `Playwright session destroyed: ${sessionId}`, sessionId);
  }

  async close(sessionId: string): Promise<void> {
    await this.destroySession(sessionId);
  }

  async closeBrowser(): Promise<void> {
    const ids = [...this.sessions.keys()];
    for (const id of ids) {
      await this.destroySession(id);
    }
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
    this.emit("log.info", "Playwright browser closed");
  }

  async navigate(sessionId: string, url: string): Promise<void> {
    if (!this.sessions.has(sessionId)) {
      await this.createSession(sessionId);
    }
    const { page } = this.getHandle(sessionId);
    this.emit("navigation.started", `Navigating → ${url}`, sessionId, { url });
    try {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
      this.emit("navigation.completed", `Loaded ${page.url()}`, sessionId, {
        url: page.url(),
        title: await page.title(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Navigation failed";
      this.emit("navigation.failed", message, sessionId, { url }, "error");
      throw error;
    }
  }

  async reload(sessionId: string): Promise<void> {
    const { page } = this.getHandle(sessionId);
    this.emit("navigation.started", "Reloading page", sessionId);
    await page.reload({ waitUntil: "domcontentloaded", timeout: 45000 });
    this.emit("navigation.completed", `Reloaded ${page.url()}`, sessionId, {
      url: page.url(),
    });
  }

  async goBack(sessionId: string): Promise<void> {
    const { page } = this.getHandle(sessionId);
    this.emit("navigation.started", "Go back", sessionId);
    await page.goBack({ waitUntil: "domcontentloaded", timeout: 45000 });
    this.emit("navigation.completed", `Back → ${page.url()}`, sessionId, {
      url: page.url(),
    });
  }

  async goForward(sessionId: string): Promise<void> {
    const { page } = this.getHandle(sessionId);
    this.emit("navigation.started", "Go forward", sessionId);
    await page.goForward({ waitUntil: "domcontentloaded", timeout: 45000 });
    this.emit("navigation.completed", `Forward → ${page.url()}`, sessionId, {
      url: page.url(),
    });
  }

  async getCurrentUrl(sessionId: string): Promise<string> {
    return this.getHandle(sessionId).page.url();
  }

  async getPageTitle(sessionId: string): Promise<string> {
    return this.getHandle(sessionId).page.title();
  }

  async screenshot(sessionId: string): Promise<string> {
    const { page } = this.getHandle(sessionId);
    const buffer = await page.screenshot({ type: "png", fullPage: false });
    const dataUrl = `data:image/png;base64,${buffer.toString("base64")}`;
    this.emit("log.info", "Screenshot captured", sessionId, {
      bytes: buffer.length,
    });
    return dataUrl;
  }

  async getHtml(sessionId: string): Promise<string> {
    const html = await this.getHandle(sessionId).page.content();
    this.emit("log.debug", "HTML captured", sessionId, {
      length: html.length,
    });
    return html;
  }
}
