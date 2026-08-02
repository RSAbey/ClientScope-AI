import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import {
  formatDuration,
  ResearchPriorityLabel,
  ResearchStatusBadge,
} from "@/components/lead-intelligence/Badges";
import { EmptyState } from "@/components/lead-intelligence/EmptyState";
import { JobControlButtons } from "@/components/lead-intelligence/JobActions";
import {
  BUSINESS_SIZE_LABELS,
  RESEARCH_SOURCE_LABELS,
} from "@/constants/lead-intelligence";
import {
  LeadDatabaseService,
  ResearchJobService,
  ResearchLogService,
} from "@/modules/lead-intelligence/services";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const job = await ResearchJobService.getById(id);
  return { title: job ? job.name : "Research Job" };
}

export default async function ResearchJobDetailPage({ params }: Props) {
  const { id } = await params;
  const job = await ResearchJobService.getById(id);
  if (!job) notFound();

  const logs = await ResearchLogService.listByJob(job.id);
  const leads = (await LeadDatabaseService.list()).filter(
    (lead) => lead.jobId === job.id
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <DashboardPageHeader
        title={job.name}
        description={`${job.criteria.industry} · ${job.criteria.country || "Any country"}`}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <ResearchStatusBadge status={job.status} />
            <Link
              href={`/app/research/jobs/${job.id}/edit`}
              className="inline-flex min-h-[36px] items-center rounded-lg border border-[var(--dash-border)] px-3 text-xs font-medium text-[var(--dash-text-soft)]"
            >
              Edit
            </Link>
            <JobControlButtons jobId={job.id} status={job.status} showDelete />
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Priority", value: <ResearchPriorityLabel priority={job.priority} /> },
          { label: "Companies", value: String(job.companiesCollected) },
          { label: "Duration", value: formatDuration(job.durationMs) },
          {
            label: "Queue Position",
            value: job.queuePosition != null ? `#${job.queuePosition}` : "—",
          },
        ].map((item) => (
          <DashboardPanel key={item.label} className="!p-4">
            <p className="text-xs uppercase tracking-widest text-[var(--dash-muted)]">
              {item.label}
            </p>
            <div className="mt-2 text-lg font-semibold text-[var(--dash-text)]">
              {item.value}
            </div>
          </DashboardPanel>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Criteria
          </h2>
          <dl className="space-y-3 text-sm">
            {[
              ["Industry", job.criteria.industry],
              ["Keywords", job.criteria.keywords.join(", ") || "—"],
              ["Country", job.criteria.country || "—"],
              ["Province", job.criteria.province || "—"],
              ["District", job.criteria.district || "—"],
              ["Min Rating", String(job.criteria.minimumRating)],
              ["Max Companies", String(job.criteria.maximumCompanies)],
              ["Business Size", BUSINESS_SIZE_LABELS[job.criteria.businessSize]],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-[var(--dash-border)]/60 pb-2"
              >
                <dt className="text-[var(--dash-muted)]">{label}</dt>
                <dd className="text-right text-[var(--dash-text)]">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            {job.criteria.sources.map((source) => (
              <span
                key={source}
                className="rounded-full border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-2.5 py-1 text-xs text-[var(--dash-text-soft)]"
              >
                {RESEARCH_SOURCE_LABELS[source]}
              </span>
            ))}
          </div>
        </DashboardPanel>

        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Job Log
          </h2>
          <ul className="max-h-80 space-y-2 overflow-y-auto">
            {logs.length === 0 && (
              <li className="text-sm text-[var(--dash-muted)]">No logs yet.</li>
            )}
            {logs.map((log) => (
              <li
                key={log.id}
                className="rounded-lg border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2"
              >
                <p className="text-[10px] uppercase text-[var(--dash-muted)]">
                  {log.level} · {new Date(log.createdAt).toLocaleString()}
                </p>
                <p className="mt-1 text-sm text-[var(--dash-text-soft)]">{log.message}</p>
              </li>
            ))}
          </ul>
        </DashboardPanel>
      </div>

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Linked Leads
        </h2>
        {leads.length === 0 ? (
          <EmptyState
            title="No companies stored for this job"
            description="Architecture only — collectors will populate the Lead Database later."
          />
        ) : (
          <ul className="space-y-2">
            {leads.map((lead) => (
              <li
                key={lead.id}
                className="rounded-xl border border-[var(--dash-border)] px-4 py-3 text-sm"
              >
                {lead.companyName}
              </li>
            ))}
          </ul>
        )}
      </DashboardPanel>
    </div>
  );
}
