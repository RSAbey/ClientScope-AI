import type { Metadata } from "next";
import Link from "next/link";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { LeadDatabaseTable } from "@/components/lead-intelligence/Tables";
import { LeadDatabaseService } from "@/modules/lead-intelligence/services";

export const metadata: Metadata = { title: "Lead Database" };
export const dynamic = "force-dynamic";

export default async function LeadDatabasePage() {
  const leads = await LeadDatabaseService.list();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Lead Database"
        description="Companies collected by research jobs before CRM handoff. Placeholder CRUD is ready for collectors."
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
        <LeadDatabaseTable leads={leads} />
      </DashboardPanel>
    </div>
  );
}
