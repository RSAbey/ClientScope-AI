import Link from "next/link";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { DashboardIcon } from "@/components/app-shell/DashboardIcon";
import {
  formatDuration,
} from "@/components/research/ResearchBadges";
import { ResearchJobsTable } from "@/components/research/ResearchJobsTable";
import { ResearchWorkflowStrip } from "@/components/research/ResearchWorkflowStrip";
import { RESEARCH_WORKFLOW_STEPS } from "@/constants/research";
import type { ResearchDashboardMetrics, ResearchJob, ResearchLog } from "@/types/research";

export function ResearchMetricsGrid({ metrics }: { metrics: ResearchDashboardMetrics }) {
  const cards = [
    {
      label: "Jobs Running",
      value: String(metrics.jobsRunning),
      hint: `${metrics.queueDepth} in queue`,
      icon: "monitor" as const,
    },
    {
      label: "Jobs Completed",
      value: String(metrics.jobsCompleted),
      hint: `${metrics.jobsFailed} failed`,
      icon: "jobs" as const,
    },
    {
      label: "Companies Collected",
      value: String(metrics.companiesCollected),
      hint: "Lead database",
      icon: "leads" as const,
    },
    {
      label: "Success Rate",
      value: `${metrics.successRate}%`,
      hint: "Completed / finished",
      icon: "analytics" as const,
    },
    {
      label: "Avg Research Time",
      value: formatDuration(metrics.averageResearchTimeMs),
      hint: "Completed jobs only",
      icon: "history" as const,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map((card) => (
        <DashboardPanel key={card.label} className="!p-4 sm:!p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-[var(--dash-muted)]">
                {card.label}
              </p>
              <p className="mt-3 text-3xl font-bold text-[var(--dash-text)]">{card.value}</p>
              <p className="mt-1 text-xs text-[var(--dash-muted)]">{card.hint}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--dash-active)] text-[var(--dash-accent)]">
              <DashboardIcon name={card.icon} />
            </div>
          </div>
        </DashboardPanel>
      ))}
    </div>
  );
}

export function ResearchDashboardView({
  metrics,
  jobs,
  logs,
}: {
  metrics: ResearchDashboardMetrics;
  jobs: ResearchJob[];
  logs: ResearchLog[];
}) {
  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-8">
      <DashboardPageHeader
        title="Research Center"
        description="AI Sales Research System for 360 Technologies — discover potential clients through queued research jobs. Collectors are not implemented in this architecture phase."
        actions={
          <Link
            href="/app/research/jobs/new"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white shadow-lg shadow-violet-500/20"
          >
            Create Job
          </Link>
        }
      />

      <ResearchMetricsGrid metrics={metrics} />

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Research Workflow
        </h2>
        <ResearchWorkflowStrip steps={RESEARCH_WORKFLOW_STEPS} />
      </DashboardPanel>

      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardPanel className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              Recent Jobs
            </h2>
            <Link
              href="/app/research/jobs"
              className="text-xs font-medium text-[var(--dash-accent)] hover:underline"
            >
              View all
            </Link>
          </div>
          <ResearchJobsTable jobs={jobs.slice(0, 6)} compact />
        </DashboardPanel>

        <DashboardPanel>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              Activity Log
            </h2>
            <Link
              href="/app/research/monitor"
              className="text-xs font-medium text-[var(--dash-accent)] hover:underline"
            >
              Monitor
            </Link>
          </div>
          <ul className="space-y-3">
            {logs.length === 0 && (
              <li className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-3 text-sm text-[var(--dash-muted)]">
                No research activity yet. Create a job to start the queue.
              </li>
            )}
            {logs.slice(0, 8).map((log) => (
              <li
                key={log.id}
                className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--dash-muted)]">
                    {log.level}
                  </span>
                  <span className="text-[10px] text-[var(--dash-muted)]">
                    {new Date(log.createdAt).toLocaleTimeString()}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--dash-text-soft)]">{log.message}</p>
              </li>
            ))}
          </ul>
        </DashboardPanel>
      </div>
    </div>
  );
}
