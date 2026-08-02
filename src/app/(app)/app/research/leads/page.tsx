import type { Metadata } from "next";
import Link from "next/link";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { ResearchEmptyState } from "@/components/research/ResearchEmptyState";
import { RESEARCH_SOURCE_LABELS } from "@/constants/research";
import { ResearchResultService } from "@/modules/research/services";

export const metadata: Metadata = { title: "Lead Database" };
export const dynamic = "force-dynamic";

export default function LeadDatabasePage() {
  const results = ResearchResultService.list();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <DashboardPageHeader
        title="Lead Database"
        description="Companies collected by research jobs before CRM handoff. Empty until collectors are implemented."
        actions={
          <Link
            href="/app/crm/companies"
            className="inline-flex min-h-[40px] items-center rounded-xl border border-[var(--dash-border)] px-4 text-sm text-[var(--dash-text-soft)]"
          >
            Open CRM Companies
          </Link>
        }
      />

      <DashboardPanel>
        {results.length === 0 ? (
          <ResearchEmptyState
            title="No leads stored"
            description="Research results will land here after collectors run. CRM sync remains a future workflow step."
            actionHref="/app/research/jobs/new"
            actionLabel="Create Research Job"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--dash-border)] text-[11px] uppercase tracking-widest text-[var(--dash-muted)]">
                  <th className="px-3 py-3 font-semibold">Company</th>
                  <th className="px-3 py-3 font-semibold">Industry</th>
                  <th className="px-3 py-3 font-semibold">Location</th>
                  <th className="px-3 py-3 font-semibold">Source</th>
                  <th className="px-3 py-3 font-semibold">CRM</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result) => (
                  <tr
                    key={result.id}
                    className="border-b border-[var(--dash-border)]/70 last:border-0"
                  >
                    <td className="px-3 py-3 font-medium text-[var(--dash-text)]">
                      {result.companyName}
                    </td>
                    <td className="px-3 py-3 text-[var(--dash-text-soft)]">
                      {result.industry ?? "—"}
                    </td>
                    <td className="px-3 py-3 text-[var(--dash-text-soft)]">
                      {[result.district, result.province, result.country]
                        .filter(Boolean)
                        .join(", ") ||
                        result.location ||
                        "—"}
                    </td>
                    <td className="px-3 py-3 text-[var(--dash-text-soft)]">
                      {RESEARCH_SOURCE_LABELS[result.source]}
                    </td>
                    <td className="px-3 py-3 text-xs text-[var(--dash-muted)]">
                      {result.crmCompanyId ?? "Not synced"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DashboardPanel>
    </div>
  );
}
