import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { AdvanceQueueButton } from "@/components/lead-intelligence/JobActions";
import { QueueCards } from "@/components/lead-intelligence/QueueCards";
import {
  ResearchJobService,
  ResearchQueueService,
} from "@/modules/lead-intelligence/services";

export const metadata: Metadata = { title: "Research Queue" };
export const dynamic = "force-dynamic";

export default async function ResearchQueuePage() {
  const queue = await ResearchQueueService.list();
  const jobs = await ResearchJobService.list();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Research Queue"
        description="Pending, running, and paused jobs in priority order. Advance the architecture worker to move jobs through the pipeline."
        actions={<AdvanceQueueButton />}
      />
      <DashboardPanel className="!bg-transparent !p-0 !shadow-none !border-0">
        <QueueCards queue={queue} jobs={jobs} />
      </DashboardPanel>
    </div>
  );
}
