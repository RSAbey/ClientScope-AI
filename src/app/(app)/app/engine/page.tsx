import type { Metadata } from "next";
import Link from "next/link";

import { DashboardIcon } from "@/components/app-shell/DashboardIcon";
import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import {
  CreateSessionForm,
  DispatchForm,
  EngineControls,
} from "@/components/browser-research/Actions";
import { EngineStateBadge } from "@/components/browser-research/Badges";
import {
  EventStream,
  QueueList,
  SessionCards,
} from "@/components/browser-research/Panels";
import { PassFailBadge } from "@/components/browser-health/Panels";
import { BrowserHealthDiagnostics } from "@/modules/browser-research/browser-health";
import { ResearchEngine } from "@/modules/browser-research/research-engine";

export const metadata: Metadata = { title: "Research Engine" };
export const dynamic = "force-dynamic";

export default function ResearchEngineDashboardPage() {
  const metrics = ResearchEngine.getMetrics();
  const engine = ResearchEngine.state.get();
  const sessions = ResearchEngine.sessions.listSessions().slice(0, 3);
  const events = ResearchEngine.events.list(8);
  const queue = ResearchEngine.queue.list().slice(0, 8);
  const healthy = BrowserHealthDiagnostics.isHealthy();
  const health = BrowserHealthDiagnostics.getLastReport();

  const cards = [
    { label: "Engine State", value: metrics.engineState, icon: "engine" as const },
    { label: "Running Sessions", value: String(metrics.sessionsRunning), icon: "monitor" as const },
    { label: "Queue Depth", value: String(metrics.queueDepth), icon: "queue" as const },
    { label: "Pipeline Active", value: String(metrics.pipelineRunsActive), icon: "pipeline" as const },
    { label: "Errors", value: String(metrics.errorCount), icon: "errors" as const },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Research Engine"
        description="Browser research infrastructure for ClientScope AI. Pass Browser Health before using Control, Research Agent, or URL extraction."
        actions={<EngineControls state={engine.state} />}
      />

      <DashboardPanel className="!p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              Browser Health
            </p>
            <p className="mt-1 text-sm text-[var(--dash-text)]">
              {health
                ? `Last run ${new Date(health.ranAt).toLocaleString()}`
                : "Not run yet — open Browser Health to unlock modules."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <PassFailBadge status={healthy ? "PASS" : "FAIL"} large />
            <Link
              href="/app/engine/health"
              className="text-sm font-medium text-[var(--dash-accent)] hover:underline"
            >
              Open diagnostics
            </Link>
          </div>
        </div>
      </DashboardPanel>

      <div className="flex flex-wrap items-center gap-3">
        <EngineStateBadge state={engine.state} />
        <span className="text-xs text-[var(--dash-muted)]">
          Adapter: {engine.adapterName || "none"} · ready={String(metrics.adapterReady)} · max
          sessions {engine.maxSessions}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <DashboardPanel key={card.label} className="!p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-widest text-[var(--dash-muted)]">
                  {card.label}
                </p>
                <p className="mt-3 text-2xl font-bold capitalize text-[var(--dash-text)]">
                  {card.value}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--dash-active)] text-[var(--dash-accent)]">
                <DashboardIcon name={card.icon} />
              </div>
            </div>
          </DashboardPanel>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Create Session
          </h2>
          <CreateSessionForm />
        </DashboardPanel>
        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Dispatch Research
          </h2>
          <DispatchForm />
        </DashboardPanel>
      </div>

      <DashboardPanel>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Recent Sessions
          </h2>
          <Link href="/app/engine/sessions" className="text-xs text-[var(--dash-accent)] hover:underline">
            View all
          </Link>
        </div>
        <SessionCards sessions={sessions} />
      </DashboardPanel>

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardPanel>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              Browser Queue
            </h2>
            <Link href="/app/engine/pipeline" className="text-xs text-[var(--dash-accent)] hover:underline">
              Pipeline
            </Link>
          </div>
          <QueueList items={queue} />
        </DashboardPanel>
        <DashboardPanel>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              Event Stream
            </h2>
            <Link href="/app/engine/logs" className="text-xs text-[var(--dash-accent)] hover:underline">
              Logs
            </Link>
          </div>
          <EventStream events={events} />
        </DashboardPanel>
      </div>
    </div>
  );
}
