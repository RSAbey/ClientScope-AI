import Link from "next/link";

import {
  formatRelativeTime,
  LeadStatusBadge,
  ResearchPriorityLabel,
  ResearchStatusBadge,
} from "@/components/lead-intelligence/Badges";
import { EmptyState } from "@/components/lead-intelligence/EmptyState";
import { JobControlButtons } from "@/components/lead-intelligence/JobActions";
import { BUSINESS_SIZE_LABELS } from "@/constants/lead-intelligence";
import type { LeadRecord, ResearchJob } from "@/types/lead-intelligence";

export function ResearchJobsTable({ jobs }: { jobs: ResearchJob[] }) {
  if (jobs.length === 0) {
    return (
      <EmptyState
        title="No research jobs yet"
        description="Create a research job to start the Lead Intelligence pipeline."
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
            <th className="px-3 py-3 font-semibold">Industry</th>
            <th className="px-3 py-3 font-semibold">Keywords</th>
            <th className="px-3 py-3 font-semibold">Updated</th>
            <th className="px-3 py-3 font-semibold">Actions</th>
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
                <p className="mt-0.5 text-xs text-[var(--dash-muted)]">
                  {BUSINESS_SIZE_LABELS[job.criteria.businessSize]} · max{" "}
                  {job.criteria.maximumCompanies}
                </p>
              </td>
              <td className="px-3 py-3">
                <ResearchStatusBadge status={job.status} />
              </td>
              <td className="px-3 py-3">
                <ResearchPriorityLabel priority={job.priority} />
              </td>
              <td className="px-3 py-3">{job.criteria.industry || "—"}</td>
              <td className="px-3 py-3 text-xs">
                {job.criteria.keywords.length
                  ? job.criteria.keywords.slice(0, 3).join(", ")
                  : "—"}
              </td>
              <td className="px-3 py-3 text-xs text-[var(--dash-muted)]">
                {formatRelativeTime(job.updatedAt)}
              </td>
              <td className="px-3 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/app/research/jobs/${job.id}/edit`}
                    className="text-xs font-medium text-[var(--dash-accent)] hover:underline"
                  >
                    Edit
                  </Link>
                  <JobControlButtons
                    jobId={job.id}
                    status={job.status}
                    showDelete
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LeadDatabaseTable({ leads }: { leads: LeadRecord[] }) {
  if (leads.length === 0) {
    return (
      <EmptyState
        title="No leads stored"
        description="Lead records will appear after collectors run. CRUD placeholders are ready for import."
        actionHref="/app/research/jobs/new"
        actionLabel="Create Research Job"
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--dash-border)] text-[11px] uppercase tracking-widest text-[var(--dash-muted)]">
            <th className="px-3 py-3 font-semibold">Company Name</th>
            <th className="px-3 py-3 font-semibold">Industry</th>
            <th className="px-3 py-3 font-semibold">Phone</th>
            <th className="px-3 py-3 font-semibold">Email</th>
            <th className="px-3 py-3 font-semibold">Website</th>
            <th className="px-3 py-3 font-semibold">Address</th>
            <th className="px-3 py-3 font-semibold">Rating</th>
            <th className="px-3 py-3 font-semibold">Lead Score</th>
            <th className="px-3 py-3 font-semibold">Status</th>
            <th className="px-3 py-3 font-semibold">Recommended Service</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr
              key={lead.id}
              className="border-b border-[var(--dash-border)]/70 text-[var(--dash-text-soft)] last:border-0"
            >
              <td className="px-3 py-3 font-medium text-[var(--dash-text)]">
                {lead.companyName}
              </td>
              <td className="px-3 py-3">{lead.industry ?? "—"}</td>
              <td className="px-3 py-3">{lead.phone ?? "—"}</td>
              <td className="px-3 py-3">{lead.email ?? "—"}</td>
              <td className="px-3 py-3">
                {lead.website ? (
                  <a
                    href={lead.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[var(--dash-accent)] hover:underline"
                  >
                    Visit
                  </a>
                ) : (
                  "—"
                )}
              </td>
              <td className="px-3 py-3 max-w-[12rem] truncate">
                {lead.address ?? "—"}
              </td>
              <td className="px-3 py-3">{lead.rating ?? "—"}</td>
              <td className="px-3 py-3 font-semibold text-[var(--dash-text)]">
                {lead.leadScore}
              </td>
              <td className="px-3 py-3">
                <LeadStatusBadge status={lead.status} />
              </td>
              <td className="px-3 py-3">{lead.recommendedService ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
