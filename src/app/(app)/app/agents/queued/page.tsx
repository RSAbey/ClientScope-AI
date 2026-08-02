import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { TickAgentButton } from "@/components/ai-agents/Actions";
import { TaskTable } from "@/components/ai-agents/Panels";
import { AiAgentFramework } from "@/modules/ai-agents/framework";

export const metadata: Metadata = { title: "Queued Tasks" };
export const dynamic = "force-dynamic";

export default function QueuedTasksPage() {
  AiAgentFramework.bootstrap();
  const tasks = AiAgentFramework.queue.listQueued();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Queued Tasks"
        description="Pending work waiting for an agent tick."
        actions={<TickAgentButton label="Process Next Task" />}
      />
      <DashboardPanel>
        <TaskTable tasks={tasks} />
      </DashboardPanel>
    </div>
  );
}
