import type { BrowserCapabilityPort } from "@/types/ai-agents";

/**
 * Interface-only bridge to Browser Manager.
 * Does NOT call Playwright or create real sessions.
 */
export class NullBrowserCapabilityPort implements BrowserCapabilityPort {
  readonly name = "null-browser-capability-port";

  isAvailable(): boolean {
    return false;
  }

  async requestSession(purpose: string) {
    return {
      accepted: false,
      reason: `Browser capability denied (architecture only). Purpose: ${purpose}`,
    };
  }

  async requestNavigation(sessionRef: string, url: string) {
    return {
      accepted: false,
      reason: `Navigation denied (no automation). session=${sessionRef} url=${url}`,
    };
  }
}

/**
 * Optional wrapper that *references* BrowserManager types/API by name only
 * without executing automation. Used when browserAccessEnabled is true.
 */
export class BrowserManagerCapabilityPort implements BrowserCapabilityPort {
  readonly name = "browser-manager-capability-port";

  isAvailable(): boolean {
    // Interface probe only — never launches browsers.
    try {
      // Dynamic import avoided; we only report architectural availability.
      return true;
    } catch {
      return false;
    }
  }

  async requestSession(purpose: string) {
    return {
      accepted: false,
      reason: `BrowserManager interface acknowledged request "${purpose}" but Sprint 04 does not implement sessions.`,
    };
  }

  async requestNavigation(sessionRef: string, url: string) {
    return {
      accepted: false,
      reason: `BrowserManager interface acknowledged navigation (${sessionRef} → ${url}) but automation is not implemented.`,
    };
  }
}

let activePort: BrowserCapabilityPort = new NullBrowserCapabilityPort();

export function getBrowserCapabilityPort(): BrowserCapabilityPort {
  return activePort;
}

export function setBrowserCapabilityPort(port: BrowserCapabilityPort): void {
  activePort = port;
}

/** Wire the interface-only Browser Manager port (still no automation). */
export function useBrowserManagerInterface(): void {
  setBrowserCapabilityPort(new BrowserManagerCapabilityPort());
}
