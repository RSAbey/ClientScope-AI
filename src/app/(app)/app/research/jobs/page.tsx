import type { Metadata } from "next";
import Link from "next/link";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { ResearchJobsTable } from "@/components/lead-intelligence/Tables";
import { ResearchJobService } from "@/modules/lead-intelligence/services";

export const metadata: Metadata = { title: "Research Jobs" };
export const dynamic = "force-dynamic";

export default async function ResearchJobsPage() {
  const jobs = await ResearchJobService.list();

  return (
    <div className="mx-auto max-w-7xl">
      <DashboardPageHeader
        title="Research Jobs"
        description="Create, edit, pause, resume, cancel, and delete discovery jobs."
        actions={
          <Link
            href="/app/research/jobs/new"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white"
          >
            Create Job
          </Link>
        }
      />
      <DashboardPanel>
        <ResearchJobsTable jobs={jobs} />
      </DashboardPanel>
    </div>
  );
}
