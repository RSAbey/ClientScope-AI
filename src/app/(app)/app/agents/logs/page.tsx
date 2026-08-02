import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { ClearAgentLogsButton } from "@/components/ai-agents/Actions";
import { AgentEventStream } from "@/components/ai-agents/Panels";
import { AiAgentFramework } from "@/modules/ai-agents/framework";

export const metadata: Metadata = { title: "Agent Logs" };
export const dynamic = "force-dynamic";

export default function AgentLogsPage() {
  AiAgentFramework.bootstrap();
  const events = AiAgentFramework.events.list(200);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <DashboardPageHeader
        title="Logs"
        description="Agent event bus — registration, planning, execution, observation, and memory events."
        actions={<ClearAgentLogsButton />}
      />
      <DashboardPanel>
        <AgentEventStream events={events} />
      </DashboardPanel>
    </div>
  );
}
