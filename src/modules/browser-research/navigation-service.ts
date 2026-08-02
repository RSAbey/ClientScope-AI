import { BrowserEventBus } from "@/modules/browser-research/events";
import { BrowserManager } from "@/modules/browser-research/browser-manager";
import type {
  NavigationRequest,
  NavigationResult,
} from "@/types/browser-research";

/**
 * Navigation Service — URL navigation contract.
 * Real page loads plug into BrowserManager.getAdapter() later.
 */
export class NavigationService {
  static async navigate(request: NavigationRequest): Promise<NavigationResult> {
    const started = Date.now();
    const session = BrowserManager.getSession(request.sessionId);

    if (!session) {
      return {
        ok: false,
        sessionId: request.sessionId,
        url: request.url,
        durationMs: 0,
        error: "Session not found",
        stub: true,
      };
    }

    if (["closed", "closing", "error"].includes(session.status)) {
      return {
        ok: false,
        sessionId: request.sessionId,
        url: request.url,
        durationMs: 0,
        error: `Session cannot navigate (status=${session.status})`,
        stub: true,
      };
    }

    BrowserManager.setStatus(request.sessionId, "navigating", {
      targetUrl: request.url,
    });

    BrowserEventBus.emit({
      type: "navigation.requested",
      message: `Navigate requested → ${request.url}`,
      sessionId: request.sessionId,
      payload: {
        url: request.url,
        waitUntil: request.waitUntil ?? "load",
        timeoutMs: request.timeoutMs ?? 30000,
      },
    });

    BrowserEventBus.emit({
      type: "navigation.started",
      message: `Navigation started (stub) → ${request.url}`,
      sessionId: request.sessionId,
    });

    const adapter = BrowserManager.getAdapter();
    if (adapter?.ready) {
      try {
        await adapter.navigate(request.sessionId, request.url);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Navigation failed";
        BrowserManager.setStatus(request.sessionId, "error", {
          errorMessage: message,
        });
        BrowserEventBus.emit({
          type: "navigation.failed",
          level: "error",
          message,
          sessionId: request.sessionId,
          payload: { url: request.url },
        });
        return {
          ok: false,
          sessionId: request.sessionId,
          url: request.url,
          durationMs: Date.now() - started,
          error: message,
          stub: true,
        };
      }
    }

    // Architecture stub completes without loading a page.
    BrowserManager.setStatus(request.sessionId, "running", {
      currentUrl: request.url,
      targetUrl: request.url,
      errorMessage: null,
    });

    const durationMs = Date.now() - started;
    BrowserEventBus.emit({
      type: "navigation.completed",
      message: `Navigation completed (architecture stub) → ${request.url}`,
      sessionId: request.sessionId,
      payload: { durationMs, stub: true },
    });

    return {
      ok: true,
      sessionId: request.sessionId,
      url: request.url,
      durationMs,
      error: null,
      stub: true,
    };
  }
}
