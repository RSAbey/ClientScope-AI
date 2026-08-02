/** Browser Health Diagnostics — PASS/FAIL checks for Playwright runtime. */

export type HealthCheckId =
  | "playwright_installed"
  | "chromium_installed"
  | "executable_found"
  | "browser_launch"
  | "screenshot"
  | "html_read";

export type HealthCheckStatus = "PASS" | "FAIL" | "PENDING";

export interface BrowserHealthCheck {
  id: HealthCheckId;
  label: string;
  status: HealthCheckStatus;
  message: string;
  detail: string | null;
  durationMs: number;
}

export interface BrowserHealthReport {
  id: string;
  ranAt: string;
  checks: BrowserHealthCheck[];
  overallPass: boolean;
  overallStatus: "PASS" | "FAIL";
  executablePath: string | null;
  playwrightVersion: string | null;
  sampleUrl: string;
  pageTitle: string | null;
  currentUrl: string | null;
  screenshotDataUrl: string | null;
  htmlPreview: string | null;
}

export const HEALTH_CHECK_ORDER: HealthCheckId[] = [
  "playwright_installed",
  "chromium_installed",
  "executable_found",
  "browser_launch",
  "screenshot",
  "html_read",
];

export const HEALTH_CHECK_LABELS: Record<HealthCheckId, string> = {
  playwright_installed: "Playwright Installed",
  chromium_installed: "Chromium Installed",
  executable_found: "Executable Found",
  browser_launch: "Browser Launch Test",
  screenshot: "Screenshot Test",
  html_read: "HTML Read Test",
};
