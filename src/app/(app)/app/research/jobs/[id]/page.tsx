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
} from "@/components/research/ResearchBadges";
import { JobControlButtons } from "@/components/research/ResearchActions";
import { ResearchEmptyState } from "@/components/research/ResearchEmptyState";
import {
  BUSINESS_SIZE_LABELS,
  RESEARCH_SOURCE_LABELS,
} from "@/constants/research";
import {
  ResearchJobService,
  ResearchLogService,
  ResearchResultService,
} from "@/modules/research/services";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const job = ResearchJobService.getById(id);
  return { title: job ? job.name : "Research Job" };
}

export default async function ResearchJobDetailPage({ params }: Props) {
  const { id } = await params;
  const job = ResearchJobService.getById(id);
  if (!job) notFound();

  const logs = ResearchLogService.listByJob(job.id);
  const results = ResearchResultService.listByJob(job.id);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <DashboardPageHeader
        title={job.name}
        description={`${job.criteria.industry} · ${job.criteria.country || "Any country"}`}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <ResearchStatusBadge status={job.status} />
            <JobControlButtons jobId={job.id} status={job.status} />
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
              ["Location", job.criteria.location || "—"],
              ["Country", job.criteria.country || "—"],
              ["Province", job.criteria.province || "—"],
              ["District", job.criteria.district || "—"],
              ["Min Rating", String(job.criteria.minimumRating)],
              ["Max Companies", String(job.criteria.maximumCompanies)],
              ["Business Size", BUSINESS_SIZE_LABELS[job.criteria.businessSize]],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-[var(--dash-border)]/60 pb-2">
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
                <div className="flex justify-between gap-2 text-[10px] uppercase tracking-wider text-[var(--dash-muted)]">
                  <span>{log.level}</span>
                  <span>{new Date(log.createdAt).toLocaleString()}</span>
                </div>
                <p className="mt-1 text-sm text-[var(--dash-text-soft)]">{log.message}</p>
              </li>
            ))}
          </ul>
        </DashboardPanel>
      </div>

      <DashboardPanel>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Collected Companies
          </h2>
          <Link
            href="/app/research/leads"
            className="text-xs text-[var(--dash-accent)] hover:underline"
          >
            Lead Database
          </Link>
        </div>
        {results.length === 0 ? (
          <ResearchEmptyState
            title="No companies stored yet"
            description="Architecture phase only — collectors and scraping are intentionally not implemented. Results will appear here after collectors are plugged in."
          />
        ) : (
          <ul className="space-y-2">
            {results.map((result) => (
              <li
                key={result.id}
                className="rounded-xl border border-[var(--dash-border)] px-4 py-3 text-sm"
              >
                {result.companyName}
              </li>
            ))}
          </ul>
        )}
      </DashboardPanel>
    </div>
  );
}
