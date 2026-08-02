import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

import { BrowserManager } from "@/modules/browser-research/browser-manager";
import { ResearchEngine } from "@/modules/browser-research/research-engine";
import { getBrowserStore } from "@/modules/browser-research/store";
import type {
  BrowserHealthCheck,
  BrowserHealthReport,
  HealthCheckId,
} from "@/types/browser-health";
import { HEALTH_CHECK_LABELS } from "@/types/browser-health";

const require = createRequire(join(process.cwd(), "package.json"));

const SAMPLE_URL = "https://example.com";
const globalKey = "__clientscope_browser_health_report__";

type HealthGlobal = {
  lastReport: BrowserHealthReport | null;
  running: boolean;
};

function healthState(): HealthGlobal {
  const g = globalThis as typeof globalThis & { [globalKey]?: HealthGlobal };
  if (!g[globalKey]) {
    g[globalKey] = { lastReport: null, running: false };
  }
  return g[globalKey];
}

/**
 * Browser Health Diagnostics — verifies Playwright runtime end-to-end.
 * Other browser modules must wait until overallStatus === PASS.
 */
export class BrowserHealthDiagnostics {
  static getLastReport(): BrowserHealthReport | null {
    return healthState().lastReport;
  }

  static isHealthy(): boolean {
    return Boolean(healthState().lastReport?.overallPass);
  }

  static assertHealthy(): void {
    const store = getBrowserStore();
    if (store.healthGateBypass) return;
    const report = healthState().lastReport;
    if (report?.overallPass) return;
    throw new Error(
      "Browser health checks have not passed. Open Research Engine → Browser Health and resolve all FAIL checks before continuing."
    );
  }

  static async run(): Promise<BrowserHealthReport> {
    const state = healthState();
    if (state.running) {
      return (
        state.lastReport ??
        emptyReport("Diagnostics already running — refresh shortly.")
      );
    }

    state.running = true;
    const started = Date.now();
    const checks: BrowserHealthCheck[] = [];
    let executablePath: string | null = null;
    let playwrightVersion: string | null = null;
    let pageTitle: string | null = null;
    let currentUrl: string | null = null;
    let screenshotDataUrl: string | null = null;
    let htmlPreview: string | null = null;
    let sessionId: string | null = null;

    const store = getBrowserStore();
    store.healthGateBypass = true;

    try {
      // 1. Playwright installed
      const t1 = Date.now();
      try {
        const pw = await import("playwright");
        const pkg = require("playwright/package.json") as { version: string };
        playwrightVersion = pkg.version;
        executablePath = pw.chromium.executablePath();
        checks.push(
          pass(
            "playwright_installed",
            `playwright@${playwrightVersion} resolved`,
            executablePath,
            Date.now() - t1
          )
        );
      } catch (error) {
        checks.push(
          fail(
            "playwright_installed",
            "Playwright package not installed or failed to load",
            errorMessage(error),
            Date.now() - t1
          )
        );
      }

      // 2. Chromium installed (revision folder present)
      const t2 = Date.now();
      if (executablePath) {
        const chromiumRoot = findChromiumRoot(executablePath);
        const installed = chromiumRoot ? existsSync(chromiumRoot) : existsSync(executablePath);
        checks.push(
          installed
            ? pass(
                "chromium_installed",
                "Chromium browser binaries are present",
                chromiumRoot || dirname(executablePath),
                Date.now() - t2
              )
            : fail(
                "chromium_installed",
                "Chromium binaries missing — run: npx playwright install chromium",
                chromiumRoot,
                Date.now() - t2
              )
        );
      } else {
        checks.push(
          fail(
            "chromium_installed",
            "Cannot verify Chromium — Playwright did not resolve",
            null,
            Date.now() - t2
          )
        );
      }

      // 3. Executable found
      const t3 = Date.now();
      if (executablePath && existsSync(executablePath)) {
        checks.push(
          pass(
            "executable_found",
            "Chromium executable path is valid",
            executablePath,
            Date.now() - t3
          )
        );
      } else {
        checks.push(
          fail(
            "executable_found",
            "Executable not found at expected path",
            executablePath,
            Date.now() - t3
          )
        );
      }

      const installOk = checks
        .filter((c) =>
          ["playwright_installed", "chromium_installed", "executable_found"].includes(c.id)
        )
        .every((c) => c.status === "PASS");

      if (!installOk) {
        checks.push(
          fail("browser_launch", "Skipped — install checks failed", null, 0),
          fail("screenshot", "Skipped — install checks failed", null, 0),
          fail("html_read", "Skipped — install checks failed", null, 0)
        );
      } else {
        ResearchEngine.bootstrap();

        // 4. Browser launch via BrowserManager
        const t4 = Date.now();
        try {
          const session = await BrowserManager.createSession({
            label: "Browser Health Diagnostics",
            targetUrl: null,
          });
          sessionId = session.id;
          await BrowserManager.openUrl(session.id, SAMPLE_URL);
          const after = BrowserManager.getSession(session.id);
          pageTitle = after?.pageTitle || null;
          currentUrl = after?.currentUrl || null;
          const status = BrowserManager.getBrowserStatus();
          if (!status.running && !status.browserConnected) {
            throw new Error("Browser reported not running after launch");
          }
          checks.push(
            pass(
              "browser_launch",
              `Launched and opened ${SAMPLE_URL}`,
              `title=${pageTitle || "(none)"} url=${currentUrl || "(none)"}`,
              Date.now() - t4
            )
          );
        } catch (error) {
          checks.push(
            fail(
              "browser_launch",
              "BrowserManager failed to launch Chromium",
              errorMessage(error),
              Date.now() - t4
            )
          );
        }

        // 5. Screenshot
        const t5 = Date.now();
        if (sessionId && checks.find((c) => c.id === "browser_launch")?.status === "PASS") {
          try {
            const shot = await BrowserManager.captureScreenshot(sessionId);
            screenshotDataUrl = shot?.screenshotDataUrl ?? null;
            if (!screenshotDataUrl) throw new Error("Screenshot data URL empty");
            checks.push(
              pass(
                "screenshot",
                "Screenshot captured successfully",
                `${screenshotDataUrl.slice(0, 40)}…`,
                Date.now() - t5
              )
            );
          } catch (error) {
            checks.push(
              fail(
                "screenshot",
                "Screenshot test failed",
                errorMessage(error),
                Date.now() - t5
              )
            );
          }
        } else {
          checks.push(
            fail("screenshot", "Skipped — browser launch failed", null, Date.now() - t5)
          );
        }

        // 6. HTML read
        const t6 = Date.now();
        if (sessionId && checks.find((c) => c.id === "browser_launch")?.status === "PASS") {
          try {
            const html = await BrowserManager.readHtml(sessionId);
            htmlPreview = html.slice(0, 1200);
            if (!html || html.length < 20) throw new Error("HTML empty or too short");
            checks.push(
              pass(
                "html_read",
                `HTML read (${html.length} characters)`,
                htmlPreview.slice(0, 120),
                Date.now() - t6
              )
            );
          } catch (error) {
            checks.push(
              fail(
                "html_read",
                "HTML read test failed",
                errorMessage(error),
                Date.now() - t6
              )
            );
          }
        } else {
          checks.push(
            fail("html_read", "Skipped — browser launch failed", null, Date.now() - t6)
          );
        }
      }

      const overallPass = checks.every((c) => c.status === "PASS");
      const report: BrowserHealthReport = {
        id: `health_${Date.now().toString(36)}`,
        ranAt: new Date().toISOString(),
        checks: orderChecks(checks),
        overallPass,
        overallStatus: overallPass ? "PASS" : "FAIL",
        executablePath,
        playwrightVersion,
        sampleUrl: SAMPLE_URL,
        pageTitle,
        currentUrl,
        screenshotDataUrl,
        htmlPreview,
      };

      // Ensure duration context
      void started;
      state.lastReport = report;
      return report;
    } finally {
      store.healthGateBypass = false;
      if (sessionId) {
        try {
          await BrowserManager.close(sessionId);
        } catch {
          /* ignore */
        }
        try {
          await BrowserManager.closeBrowser();
        } catch {
          /* ignore */
        }
      }
      state.running = false;
    }
  }
}

function pass(
  id: HealthCheckId,
  message: string,
  detail: string | null,
  durationMs: number
): BrowserHealthCheck {
  return {
    id,
    label: HEALTH_CHECK_LABELS[id],
    status: "PASS",
    message,
    detail,
    durationMs,
  };
}

function fail(
  id: HealthCheckId,
  message: string,
  detail: string | null,
  durationMs: number
): BrowserHealthCheck {
  return {
    id,
    label: HEALTH_CHECK_LABELS[id],
    status: "FAIL",
    message,
    detail,
    durationMs,
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function orderChecks(checks: BrowserHealthCheck[]): BrowserHealthCheck[] {
  const order = Object.keys(HEALTH_CHECK_LABELS) as HealthCheckId[];
  return order
    .map((id) => checks.find((c) => c.id === id))
    .filter((c): c is BrowserHealthCheck => Boolean(c));
}

function findChromiumRoot(executablePath: string): string | null {
  // .../chromium-1234/chrome-win64/chrome.exe → .../chromium-1234
  let dir = dirname(executablePath);
  for (let i = 0; i < 4; i++) {
    const base = dir.split(/[/\\]/).pop() || "";
    if (/^chromium/i.test(base)) return dir;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return join(dirname(executablePath), "..");
}

function emptyReport(message: string): BrowserHealthReport {
  return {
    id: "health_pending",
    ranAt: new Date().toISOString(),
    checks: (Object.keys(HEALTH_CHECK_LABELS) as HealthCheckId[]).map((id) =>
      fail(id, message, null, 0)
    ),
    overallPass: false,
    overallStatus: "FAIL",
    executablePath: null,
    playwrightVersion: null,
    sampleUrl: SAMPLE_URL,
    pageTitle: null,
    currentUrl: null,
    screenshotDataUrl: null,
    htmlPreview: null,
  };
}
