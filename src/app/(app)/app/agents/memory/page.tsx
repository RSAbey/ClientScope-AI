import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { WriteMemoryForm } from "@/components/ai-agents/Actions";
import { MemoryList } from "@/components/ai-agents/Panels";
import { AiAgentFramework } from "@/modules/ai-agents/framework";

export const metadata: Metadata = { title: "Agent Memory" };
export const dynamic = "force-dynamic";

export default function AgentMemoryPage() {
  AiAgentFramework.bootstrap();
  const agents = AiAgentFramework.manager.listAgents();
  const entries = AiAgentFramework.memory.list();
  const defaultAgentId = agents[0]?.id ?? "";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <DashboardPageHeader
        title="Memory"
        description="Short-term, working, long-term, and episodic memory for all agents."
      />
      {defaultAgentId && (
        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Write Memory
          </h2>
          <WriteMemoryForm agentId={defaultAgentId} />
        </DashboardPanel>
      )}
      <DashboardPanel>
        <MemoryList entries={entries} />
      </DashboardPanel>
    </div>
  );
}
