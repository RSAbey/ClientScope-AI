import type { Metadata } from "next";
import Link from "next/link";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { AdvanceQueueButton } from "@/components/research/ResearchActions";
import { ResearchMetricsGrid } from "@/components/research/ResearchDashboardView";
import { ResearchStatusBadge } from "@/components/research/ResearchBadges";
import {
  ResearchJobService,
  ResearchLogService,
  ResearchMetricsService,
  ResearchQueueService,
} from "@/modules/research/services";

export const metadata: Metadata = { title: "Job Monitor" };
export const dynamic = "force-dynamic";

export default function JobMonitorPage() {
  const metrics = ResearchMetricsService.getDashboardMetrics();
  const activeJobs = ResearchJobService.list().filter((job) =>
    ["waiting", "running", "paused", "pending"].includes(job.status)
  );
  const queue = ResearchQueueService.list();
  const logs = ResearchLogService.list(40);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Job Monitor"
        description="Live operational view of the research engine — queue depth, active jobs, and architecture worker logs."
        actions={<AdvanceQueueButton label="Run Worker Tick" />}
      />

      <ResearchMetricsGrid metrics={metrics} />

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Active Jobs ({activeJobs.length})
          </h2>
          <ul className="space-y-3">
            {activeJobs.length === 0 && (
              <li className="text-sm text-[var(--dash-muted)]">No active jobs.</li>
            )}
            {activeJobs.map((job) => (
              <li
                key={job.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-3"
              >
                <div>
                  <Link
                    href={`/app/research/jobs/${job.id}`}
                    className="text-sm font-medium text-[var(--dash-text)] hover:text-[var(--dash-accent)]"
                  >
                    {job.name}
                  </Link>
                  <p className="mt-1 text-xs text-[var(--dash-muted)]">
                    Queue #{job.queuePosition ?? "—"} · {job.criteria.industry}
                  </p>
                </div>
                <ResearchStatusBadge status={job.status} />
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-[var(--dash-muted)]">
            Queue depth: {queue.length}. Max concurrent from Research Settings.
          </p>
        </DashboardPanel>

        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Engine Log Stream
          </h2>
          <ul className="max-h-[28rem] space-y-2 overflow-y-auto">
            {logs.length === 0 && (
              <li className="text-sm text-[var(--dash-muted)]">
                Waiting for research activity…
              </li>
            )}
            {logs.map((log) => (
              <li
                key={log.id}
                className="rounded-lg border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2 font-mono text-xs"
              >
                <span className="text-[var(--dash-muted)]">
                  [{new Date(log.createdAt).toLocaleTimeString()}]{" "}
                  {log.level.toUpperCase()}
                </span>
                <p className="mt-1 text-[var(--dash-text-soft)]">{log.message}</p>
              </li>
            ))}
          </ul>
        </DashboardPanel>
      </div>
    </div>
  );
}
