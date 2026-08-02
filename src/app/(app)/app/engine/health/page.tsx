import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import {
  HealthChecksList,
  OverallHealthBanner,
  RunHealthDiagnosticsButton,
} from "@/components/browser-health/Panels";
import { BrowserHealthDiagnostics } from "@/modules/browser-research/browser-health";

export const metadata: Metadata = { title: "Browser Health" };
export const dynamic = "force-dynamic";
export const maxDuration = 120;

export default async function BrowserHealthPage() {
  // Run diagnostics automatically on every visit
  const report = await BrowserHealthDiagnostics.run();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Browser Health"
        description="Automatic Playwright diagnostics — install, Chromium binaries, executable path, launch, screenshot, and HTML read. Other browser modules stay locked until all checks PASS."
        actions={<RunHealthDiagnosticsButton />}
      />

      <OverallHealthBanner report={report} />

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Diagnostic Checks
        </h2>
        <HealthChecksList checks={report.checks} />
      </DashboardPanel>

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Runtime Details
          </h2>
          <dl className="space-y-2 text-sm">
            <Row label="Playwright Version" value={report.playwrightVersion || "—"} />
            <Row label="Executable Path" value={report.executablePath || "—"} />
            <Row label="Sample URL" value={report.sampleUrl} />
            <Row label="Page Title" value={report.pageTitle || "—"} />
            <Row label="Current URL" value={report.currentUrl || "—"} />
          </dl>
        </DashboardPanel>

        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Screenshot Preview
          </h2>
          {report.screenshotDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={report.screenshotDataUrl}
              alt="Health diagnostic screenshot"
              className="w-full rounded-xl border border-[var(--dash-border)] bg-black/20"
            />
          ) : (
            <p className="text-sm text-[var(--dash-muted)]">No screenshot (check failed).</p>
          )}
        </DashboardPanel>
      </div>

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          HTML Preview
        </h2>
        {report.htmlPreview ? (
          <pre className="max-h-64 overflow-auto rounded-xl border border-[var(--dash-border)] bg-black/20 p-3 font-mono text-[11px] text-[var(--dash-text-soft)]">
            {report.htmlPreview}
          </pre>
        ) : (
          <p className="text-sm text-[var(--dash-muted)]">No HTML (check failed).</p>
        )}
      </DashboardPanel>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2 sm:grid-cols-[9rem_1fr]">
      <dt className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
        {label}
      </dt>
      <dd className="break-all text-[var(--dash-text-soft)]">{value}</dd>
    </div>
  );
}
