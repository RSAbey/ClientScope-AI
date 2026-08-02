import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { formatDuration } from "@/components/lead-intelligence/Badges";
import { ResearchJobsTable } from "@/components/lead-intelligence/Tables";
import {
  LeadIntelligenceMetricsService,
  ResearchJobService,
} from "@/modules/lead-intelligence/services";

export const metadata: Metadata = { title: "Research History" };
export const dynamic = "force-dynamic";

export default async function ResearchHistoryPage() {
  const jobs = await ResearchJobService.list();
  const stats = await LeadIntelligenceMetricsService.getHistoryStatistics();

  const completed = jobs.filter((j) => j.status === "completed");
  const running = jobs.filter((j) => j.status === "running");
  const cancelled = jobs.filter((j) => j.status === "cancelled");

  const summary = [
    { label: "Completed Jobs", value: stats.completed },
    { label: "Running Jobs", value: stats.running },
    { label: "Cancelled Jobs", value: stats.cancelled },
    { label: "Failed", value: stats.failed },
    { label: "Companies", value: stats.totalCompanies },
    {
      label: "Avg Duration",
      value: formatDuration(stats.averageDurationMs),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Research History"
        description="Completed, running, and cancelled jobs with operational statistics."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {summary.map((item) => (
          <DashboardPanel key={item.label} className="!p-4">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              {item.label}
            </p>
            <p className="mt-2 text-2xl font-bold text-[var(--dash-text)]">
              {item.value}
            </p>
          </DashboardPanel>
        ))}
      </div>

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Completed Jobs
        </h2>
        <ResearchJobsTable jobs={completed} />
      </DashboardPanel>

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Running Jobs
        </h2>
        <ResearchJobsTable jobs={running} />
      </DashboardPanel>

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Cancelled Jobs
        </h2>
        <ResearchJobsTable jobs={cancelled} />
      </DashboardPanel>
    </div>
  );
}
