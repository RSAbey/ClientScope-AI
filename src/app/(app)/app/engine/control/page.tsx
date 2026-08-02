import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { BrowserHealthGate } from "@/components/browser-health/Panels";
import { SessionStatusBadge } from "@/components/browser-research/Badges";
import {
  BrowserSessionControls,
  CloseBrowserButton,
  LaunchBrowserForm,
} from "@/components/browser-research/BrowserControls";
import { EventStream } from "@/components/browser-research/Panels";
import { BrowserHealthDiagnostics } from "@/modules/browser-research/browser-health";
import { ResearchEngine } from "@/modules/browser-research/research-engine";

export const metadata: Metadata = { title: "Browser Control" };
export const dynamic = "force-dynamic";

export default function BrowserControlPage() {
  ResearchEngine.bootstrap();
  const healthy = BrowserHealthDiagnostics.isHealthy();
  if (!healthy) {
    return <BrowserHealthGate healthy={false}>{null}</BrowserHealthGate>;
  }

  const status = ResearchEngine.browserManager.getBrowserStatus();
  const sessions = ResearchEngine.sessions
    .listSessions()
    .filter((s) => s.status !== "closed");
  const active = sessions[0] ?? null;
  const events = ResearchEngine.events.list(12);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Browser Control"
        description="Playwright adapter controls only — launch Chromium, open any URL, navigate, screenshot, and inspect HTML. No Maps, leads, or AI."
        actions={<CloseBrowserButton />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardPanel className="!p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Browser Running
          </p>
          <p className="mt-2 text-2xl font-bold text-[var(--dash-text)]">
            {status.running ? "Yes" : "No"}
          </p>
        </DashboardPanel>
        <DashboardPanel className="!p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Adapter
          </p>
          <p className="mt-2 text-lg font-semibold text-[var(--dash-text)]">
            {status.adapterName}
          </p>
        </DashboardPanel>
        <DashboardPanel className="!p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Current URL
          </p>
          <p className="mt-2 truncate text-sm font-medium text-[var(--dash-text)]">
            {active?.currentUrl || "—"}
          </p>
        </DashboardPanel>
        <DashboardPanel className="!p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Current Title
          </p>
          <p className="mt-2 truncate text-sm font-medium text-[var(--dash-text)]">
            {active?.pageTitle || "—"}
          </p>
        </DashboardPanel>
      </div>

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Launch / Open URL
        </h2>
        <LaunchBrowserForm />
      </DashboardPanel>

      {active && (
        <DashboardPanel>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[var(--dash-text)]">{active.label}</h2>
              <p className="text-xs text-[var(--dash-muted)]">{active.id}</p>
            </div>
            <SessionStatusBadge status={active.status} />
          </div>
          <BrowserSessionControls sessionId={active.id} />
        </DashboardPanel>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Screenshot Preview
          </h2>
          {active?.screenshotDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={active.screenshotDataUrl}
              alt="Browser screenshot preview"
              className="w-full rounded-xl border border-[var(--dash-border)] bg-black/20"
            />
          ) : (
            <p className="text-sm text-[var(--dash-muted)]">
              No screenshot yet. Open a URL or click Screenshot.
            </p>
          )}
        </DashboardPanel>

        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            HTML Preview
          </h2>
          {active?.htmlPreview ? (
            <pre className="max-h-[28rem] overflow-auto rounded-xl border border-[var(--dash-border)] bg-black/20 p-3 font-mono text-[11px] text-[var(--dash-text-soft)]">
              {active.htmlPreview}
            </pre>
          ) : (
            <p className="text-sm text-[var(--dash-muted)]">
              No HTML captured yet. Open a URL or click Get HTML.
            </p>
          )}
        </DashboardPanel>
      </div>

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Browser Events
        </h2>
        <EventStream events={events} />
      </DashboardPanel>

      {sessions.length > 1 && (
        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            All Active Sessions
          </h2>
          <ul className="space-y-3">
            {sessions.map((session) => (
              <li
                key={session.id}
                className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-[var(--dash-text)]">{session.label}</p>
                    <p className="text-xs text-[var(--dash-muted)]">
                      {session.currentUrl || "No URL"} · {session.pageTitle || "No title"}
                    </p>
                  </div>
                  <SessionStatusBadge status={session.status} />
                </div>
              </li>
            ))}
          </ul>
        </DashboardPanel>
      )}
    </div>
  );
}
