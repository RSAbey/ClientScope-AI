import type { Metadata } from "next";
import Link from "next/link";

import { DashboardIcon } from "@/components/app-shell/DashboardIcon";
import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { formatDuration } from "@/components/lead-intelligence/Badges";
import { AdvanceQueueButton } from "@/components/lead-intelligence/JobActions";
import { ResearchJobsTable } from "@/components/lead-intelligence/Tables";
import {
  LeadIntelligenceMetricsService,
  ResearchJobService,
  ResearchLogService,
} from "@/modules/lead-intelligence/services";

export const metadata: Metadata = { title: "Lead Intelligence Center" };
export const dynamic = "force-dynamic";

export default async function LeadIntelligenceHomePage() {
  const metrics = await LeadIntelligenceMetricsService.getDashboardMetrics();
  const jobs = await ResearchJobService.list();
  const logs = await ResearchLogService.list(8);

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
      hint: `${metrics.jobsCancelled} cancelled`,
      icon: "jobs" as const,
    },
    {
      label: "Lead Database",
      value: String(metrics.leadsTotal),
      hint: `${metrics.companiesCollected} from jobs`,
      icon: "leads" as const,
    },
    {
      label: "AI Recommendations",
      value: String(metrics.recommendationsTotal),
      hint: `${metrics.successRate}% success rate`,
      icon: "spark" as const,
    },
    {
      label: "Avg Research Time",
      value: formatDuration(metrics.averageResearchTimeMs),
      hint: "Completed jobs",
      icon: "history" as const,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-8">
      <DashboardPageHeader
        title="Lead Intelligence Center"
        description="Enterprise discovery management for 360 Technologies — jobs, queue, lead database, and AI recommendations. Collectors are not implemented in this sprint."
        actions={
          <div className="flex flex-wrap gap-2">
            <AdvanceQueueButton label="Run Worker Tick" />
            <Link
              href="/app/research/jobs/new"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white shadow-lg shadow-violet-500/20"
            >
              Create Job
            </Link>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <DashboardPanel key={card.label} className="!p-4 sm:!p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-[var(--dash-muted)]">
                  {card.label}
                </p>
                <p className="mt-3 text-3xl font-bold text-[var(--dash-text)]">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-[var(--dash-muted)]">{card.hint}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--dash-active)] text-[var(--dash-accent)]">
                <DashboardIcon name={card.icon} />
              </div>
            </div>
          </DashboardPanel>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardPanel className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              Research Jobs
            </h2>
            <Link
              href="/app/research/jobs"
              className="text-xs font-medium text-[var(--dash-accent)] hover:underline"
            >
              View all
            </Link>
          </div>
          <ResearchJobsTable jobs={jobs.slice(0, 6)} />
        </DashboardPanel>

        <DashboardPanel>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              Activity
            </h2>
            <Link
              href="/app/research/queue"
              className="text-xs font-medium text-[var(--dash-accent)] hover:underline"
            >
              Queue
            </Link>
          </div>
          <ul className="space-y-3">
            {logs.length === 0 && (
              <li className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-3 text-sm text-[var(--dash-muted)]">
                No activity yet. Create a job to begin.
              </li>
            )}
            {logs.map((log) => (
              <li
                key={log.id}
                className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-3"
              >
                <p className="text-[10px] uppercase tracking-wider text-[var(--dash-muted)]">
                  {log.level}
                </p>
                <p className="mt-1 text-sm text-[var(--dash-text-soft)]">{log.message}</p>
              </li>
            ))}
          </ul>
        </DashboardPanel>
      </div>
    </div>
  );
}
