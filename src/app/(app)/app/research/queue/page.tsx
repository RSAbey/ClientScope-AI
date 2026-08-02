import type { Metadata } from "next";
import Link from "next/link";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import {
  ResearchPriorityLabel,
  ResearchStatusBadge,
} from "@/components/research/ResearchBadges";
import { AdvanceQueueButton } from "@/components/research/ResearchActions";
import { ResearchEmptyState } from "@/components/research/ResearchEmptyState";
import {
  ResearchJobService,
  ResearchQueueService,
} from "@/modules/research/services";

export const metadata: Metadata = { title: "Research Queue" };
export const dynamic = "force-dynamic";

export default function ResearchQueuePage() {
  const queue = ResearchQueueService.list();
  const jobs = ResearchJobService.list();
  const jobMap = new Map(jobs.map((job) => [job.id, job]));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <DashboardPageHeader
        title="Research Queue"
        description="Priority-ordered waiting and running jobs. Advance the architecture worker to move jobs Waiting → Running → Completed."
        actions={<AdvanceQueueButton />}
      />

      <DashboardPanel>
        {queue.length === 0 ? (
          <ResearchEmptyState
            title="Queue is empty"
            description="Create a research job to enqueue discovery work."
            actionHref="/app/research/jobs/new"
            actionLabel="Create Job"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--dash-border)] text-[11px] uppercase tracking-widest text-[var(--dash-muted)]">
                  <th className="px-3 py-3 font-semibold">#</th>
                  <th className="px-3 py-3 font-semibold">Job</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold">Priority</th>
                  <th className="px-3 py-3 font-semibold">Attempts</th>
                  <th className="px-3 py-3 font-semibold">Locked</th>
                </tr>
              </thead>
              <tbody>
                {queue.map((item) => {
                  const job = jobMap.get(item.jobId);
                  return (
                    <tr
                      key={item.id}
                      className="border-b border-[var(--dash-border)]/70 last:border-0"
                    >
                      <td className="px-3 py-3 text-[var(--dash-muted)]">{item.position}</td>
                      <td className="px-3 py-3">
                        <Link
                          href={`/app/research/jobs/${item.jobId}`}
                          className="font-medium text-[var(--dash-text)] hover:text-[var(--dash-accent)]"
                        >
                          {job?.name ?? item.jobId}
                        </Link>
                      </td>
                      <td className="px-3 py-3">
                        <ResearchStatusBadge status={item.status} />
                      </td>
                      <td className="px-3 py-3">
                        <ResearchPriorityLabel priority={item.priority} />
                      </td>
                      <td className="px-3 py-3 text-[var(--dash-text-soft)]">
                        {item.attempts}/{item.maxAttempts}
                      </td>
                      <td className="px-3 py-3 text-xs text-[var(--dash-muted)]">
                        {item.lockedAt
                          ? new Date(item.lockedAt).toLocaleString()
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </DashboardPanel>
    </div>
  );
}
