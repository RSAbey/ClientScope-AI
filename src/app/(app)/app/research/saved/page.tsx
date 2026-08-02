import type { Metadata } from "next";
import Link from "next/link";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { ResearchEmptyState } from "@/components/research/ResearchEmptyState";
import {
  BUSINESS_SIZE_LABELS,
  RESEARCH_PRIORITY_LABELS,
  RESEARCH_SOURCE_LABELS,
} from "@/constants/research";
import { SavedSearchService } from "@/modules/research/services";

export const metadata: Metadata = { title: "Saved Searches" };
export const dynamic = "force-dynamic";

export default function SavedSearchesPage() {
  const saved = SavedSearchService.list();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <DashboardPageHeader
        title="Saved Searches"
        description="Reusable research criteria. Create a job with “Save this search” enabled to populate this list."
        actions={
          <Link
            href="/app/research/jobs/new"
            className="inline-flex min-h-[40px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white"
          >
            Create Job
          </Link>
        }
      />

      <DashboardPanel>
        {saved.length === 0 ? (
          <ResearchEmptyState
            title="No saved searches"
            description="When creating a job, enable “Save this search for reuse” to store criteria here."
            actionHref="/app/research/jobs/new"
            actionLabel="Create Job"
          />
        ) : (
          <ul className="space-y-3">
            {saved.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[var(--dash-text)]">{item.name}</p>
                    <p className="mt-1 text-sm text-[var(--dash-muted)]">
                      {item.criteria.industry} ·{" "}
                      {item.criteria.province || item.criteria.location || "Any location"} ·{" "}
                      {BUSINESS_SIZE_LABELS[item.criteria.businessSize]} ·{" "}
                      {RESEARCH_PRIORITY_LABELS[item.priority]}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.criteria.sources.map((source) => (
                        <span
                          key={source}
                          className="rounded-full border border-[var(--dash-border)] px-2.5 py-0.5 text-[11px] text-[var(--dash-text-soft)]"
                        >
                          {RESEARCH_SOURCE_LABELS[source]}
                        </span>
                      ))}
                    </div>
                  </div>
                  <Link
                    href={`/app/research/jobs/new?from=${item.id}`}
                    className="text-xs font-medium text-[var(--dash-accent)] hover:underline"
                  >
                    Use criteria
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </DashboardPanel>
    </div>
  );
}
