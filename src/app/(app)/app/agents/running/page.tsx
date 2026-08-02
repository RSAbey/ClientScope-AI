import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { AgentCards } from "@/components/ai-agents/Panels";
import { AiAgentFramework } from "@/modules/ai-agents/framework";

export const metadata: Metadata = { title: "Running Agents" };
export const dynamic = "force-dynamic";

export default function RunningAgentsPage() {
  AiAgentFramework.bootstrap();
  const running = AiAgentFramework.manager.listRunning();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Running Agents"
        description="Agents currently planning, executing, or observing tasks."
      />
      <DashboardPanel className="!bg-transparent !border-0 !p-0 !shadow-none">
        <AgentCards agents={running} />
      </DashboardPanel>
    </div>
  );
}
