import { BrowserEventBus } from "@/modules/browser-research/events";
import { BrowserManager } from "@/modules/browser-research/browser-manager";
import type {
  NavigationRequest,
  NavigationResult,
} from "@/types/browser-research";

/**
 * Navigation Service — delegates to Browser Manager / Playwright adapter.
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
        stub: false,
      };
    }

    if (["closed", "closing", "error"].includes(session.status)) {
      return {
        ok: false,
        sessionId: request.sessionId,
        url: request.url,
        durationMs: 0,
        error: `Session cannot navigate (status=${session.status})`,
        stub: false,
      };
    }

    try {
      await BrowserManager.openUrl(request.sessionId, request.url);
      const updated = BrowserManager.getSession(request.sessionId);
      return {
        ok: true,
        sessionId: request.sessionId,
        url: updated?.currentUrl || request.url,
        durationMs: Date.now() - started,
        error: null,
        stub: false,
      };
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
        stub: false,
      };
    }
  }
}
