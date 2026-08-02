import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { ResearchJobsTable } from "@/components/research/ResearchJobsTable";
import { ResearchJobService } from "@/modules/research/services";

export const metadata: Metadata = { title: "Research History" };
export const dynamic = "force-dynamic";

export default function ResearchHistoryPage() {
  const history = ResearchJobService.list().filter((job) =>
    ["completed", "cancelled", "failed"].includes(job.status)
  );

  return (
    <div className="mx-auto max-w-7xl">
      <DashboardPageHeader
        title="Research History"
        description="Completed, cancelled, and failed research runs."
      />
      <DashboardPanel>
        <ResearchJobsTable jobs={history} />
      </DashboardPanel>
    </div>
  );
}
