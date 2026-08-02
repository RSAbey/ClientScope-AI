import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { TaskTable } from "@/components/ai-agents/Panels";
import { AiAgentFramework } from "@/modules/ai-agents/framework";

export const metadata: Metadata = { title: "Completed Tasks" };
export const dynamic = "force-dynamic";

export default function CompletedTasksPage() {
  AiAgentFramework.bootstrap();
  const tasks = AiAgentFramework.queue.listCompleted();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Completed Tasks"
        description="Finished agent tasks across Core, Sales, Research, Proposal, Email, and CEO agents."
      />
      <DashboardPanel>
        <TaskTable tasks={tasks} />
      </DashboardPanel>
    </div>
  );
}
