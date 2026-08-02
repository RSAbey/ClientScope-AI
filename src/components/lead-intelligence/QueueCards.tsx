import Link from "next/link";

import {
  formatRelativeTime,
  ResearchPriorityLabel,
  ResearchStatusBadge,
} from "@/components/lead-intelligence/Badges";
import { EmptyState } from "@/components/lead-intelligence/EmptyState";
import { JobControlButtons } from "@/components/lead-intelligence/JobActions";
import { RESEARCH_SOURCE_LABELS } from "@/constants/lead-intelligence";
import type { ResearchJob, ResearchQueueItem } from "@/types/lead-intelligence";

export function QueueCards({
  queue,
  jobs,
}: {
  queue: ResearchQueueItem[];
  jobs: ResearchJob[];
}) {
  const jobMap = new Map(jobs.map((job) => [job.id, job]));

  if (queue.length === 0) {
    return (
      <EmptyState
        title="Queue is empty"
        description="Create a research job to enqueue discovery work. Collectors are not implemented in this sprint."
        actionHref="/app/research/jobs/new"
        actionLabel="Create Job"
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {queue.map((item) => {
        const job = jobMap.get(item.jobId);
        return (
          <article
            key={item.id}
            className="relative overflow-hidden rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-panel)] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-400" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--dash-muted)]">
                  Position #{item.position}
                </p>
                <Link
                  href={`/app/research/jobs/${item.jobId}`}
                  className="mt-1 block text-lg font-semibold text-[var(--dash-text)] hover:text-[var(--dash-accent)]"
                >
                  {job?.name ?? item.jobId}
                </Link>
              </div>
              <ResearchStatusBadge status={item.status} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2">
                <p className="text-[10px] uppercase tracking-widest text-[var(--dash-muted)]">
                  Priority
                </p>
                <div className="mt-1">
                  <ResearchPriorityLabel priority={item.priority} />
                </div>
              </div>
              <div className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2">
                <p className="text-[10px] uppercase tracking-widest text-[var(--dash-muted)]">
                  Attempts
                </p>
                <p className="mt-1 font-medium text-[var(--dash-text)]">
                  {item.attempts}/{item.maxAttempts}
                </p>
              </div>
            </div>

            {job && (
              <p className="mt-3 text-xs text-[var(--dash-muted)]">
                {job.criteria.industry}
                {job.criteria.district ? ` · ${job.criteria.district}` : ""}
                {job.criteria.keywords.length
                  ? ` · ${job.criteria.keywords.slice(0, 3).join(", ")}`
                  : ""}
              </p>
            )}

            {job && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {job.criteria.sources.slice(0, 3).map((source) => (
                  <span
                    key={source}
                    className="rounded-full border border-[var(--dash-border)] px-2 py-0.5 text-[10px] text-[var(--dash-text-soft)]"
                  >
                    {RESEARCH_SOURCE_LABELS[source]}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--dash-border)] pt-4">
              <p className="text-[11px] text-[var(--dash-muted)]">
                Updated {formatRelativeTime(item.updatedAt)}
              </p>
              {job && (
                <JobControlButtons jobId={job.id} status={job.status} />
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
