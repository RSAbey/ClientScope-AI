import Link from "next/link";

import {
  formatDuration,
  formatRelativeTime,
  ResearchPriorityLabel,
  ResearchStatusBadge,
} from "@/components/research/ResearchBadges";
import { ResearchEmptyState } from "@/components/research/ResearchEmptyState";
import {
  BUSINESS_SIZE_LABELS,
} from "@/constants/research";
import type { ResearchJob } from "@/types/research";

export function ResearchJobsTable({
  jobs,
  compact = false,
}: {
  jobs: ResearchJob[];
  compact?: boolean;
}) {
  if (jobs.length === 0) {
    return (
      <ResearchEmptyState
        title="No research jobs yet"
        description="Create a research job to enqueue discovery work. Collectors will plug into this pipeline later."
        actionHref="/app/research/jobs/new"
        actionLabel="Create Job"
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--dash-border)] text-[11px] uppercase tracking-widest text-[var(--dash-muted)]">
            <th className="px-3 py-3 font-semibold">Job</th>
            <th className="px-3 py-3 font-semibold">Status</th>
            <th className="px-3 py-3 font-semibold">Priority</th>
            {!compact && <th className="px-3 py-3 font-semibold">Industry</th>}
            {!compact && <th className="px-3 py-3 font-semibold">Location</th>}
            <th className="px-3 py-3 font-semibold">Companies</th>
            {!compact && <th className="px-3 py-3 font-semibold">Duration</th>}
            <th className="px-3 py-3 font-semibold">Updated</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr
              key={job.id}
              className="border-b border-[var(--dash-border)]/70 text-[var(--dash-text-soft)] last:border-0"
            >
              <td className="px-3 py-3">
                <Link
                  href={`/app/research/jobs/${job.id}`}
                  className="font-medium text-[var(--dash-text)] hover:text-[var(--dash-accent)]"
                >
                  {job.name}
                </Link>
                {!compact && (
                  <p className="mt-0.5 text-xs text-[var(--dash-muted)]">
                    {BUSINESS_SIZE_LABELS[job.criteria.businessSize]} · max{" "}
                    {job.criteria.maximumCompanies}
                  </p>
                )}
              </td>
              <td className="px-3 py-3">
                <ResearchStatusBadge status={job.status} />
              </td>
              <td className="px-3 py-3">
                <ResearchPriorityLabel priority={job.priority} />
              </td>
              {!compact && (
                <td className="px-3 py-3">{job.criteria.industry || "—"}</td>
              )}
              {!compact && (
                <td className="px-3 py-3">
                  {[job.criteria.district, job.criteria.province, job.criteria.country]
                    .filter(Boolean)
                    .join(", ") || job.criteria.location || "—"}
                </td>
              )}
              <td className="px-3 py-3">{job.companiesCollected}</td>
              {!compact && (
                <td className="px-3 py-3">{formatDuration(job.durationMs)}</td>
              )}
              <td className="px-3 py-3 text-xs text-[var(--dash-muted)]">
                {formatRelativeTime(job.updatedAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
