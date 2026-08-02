import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { AgentStatusBadge } from "@/components/ai-agents/Badges";
import { AGENT_KIND_LABELS } from "@/constants/ai-agents";
import { AiAgentFramework } from "@/modules/ai-agents/framework";

export const metadata: Metadata = { title: "Agent Metrics" };
export const dynamic = "force-dynamic";

export default function AgentMetricsPage() {
  const metrics = AiAgentFramework.getMetrics();
  const agents = AiAgentFramework.manager.listAgents();

  const summary = [
    { label: "Framework", value: metrics.frameworkStatus },
    { label: "Agents Total", value: String(metrics.agentsTotal) },
    { label: "Agents Running", value: String(metrics.agentsRunning) },
    { label: "Tasks Queued", value: String(metrics.tasksQueued) },
    { label: "Tasks Running", value: String(metrics.tasksRunning) },
    { label: "Tasks Completed", value: String(metrics.tasksCompleted) },
    { label: "Tasks Failed", value: String(metrics.tasksFailed) },
    { label: "Memory Entries", value: String(metrics.memoryEntries) },
    { label: "Events", value: String(metrics.eventCount) },
    { label: "Errors", value: String(metrics.errorCount) },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Metrics"
        description="Operational metrics for the AI Agent Framework and each registered agent."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {summary.map((item) => (
          <DashboardPanel key={item.label} className="!p-4">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              {item.label}
            </p>
            <p className="mt-2 text-xl font-bold capitalize text-[var(--dash-text)]">
              {item.value}
            </p>
          </DashboardPanel>
        ))}
      </div>

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Per-Agent Metrics
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--dash-border)] text-[11px] uppercase tracking-widest text-[var(--dash-muted)]">
                <th className="px-3 py-3">Agent</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Queued</th>
                <th className="px-3 py-3">Completed</th>
                <th className="px-3 py-3">Failed</th>
                <th className="px-3 py-3">Memory</th>
                <th className="px-3 py-3">Last Active</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((agent) => (
                <tr
                  key={agent.id}
                  className="border-b border-[var(--dash-border)]/70 last:border-0"
                >
                  <td className="px-3 py-3 font-medium text-[var(--dash-text)]">
                    {AGENT_KIND_LABELS[agent.kind]}
                  </td>
                  <td className="px-3 py-3">
                    <AgentStatusBadge status={agent.status} />
                  </td>
                  <td className="px-3 py-3">{agent.metrics.tasksQueued}</td>
                  <td className="px-3 py-3">{agent.metrics.tasksCompleted}</td>
                  <td className="px-3 py-3">{agent.metrics.tasksFailed}</td>
                  <td className="px-3 py-3">{agent.metrics.memoryEntries}</td>
                  <td className="px-3 py-3 text-xs text-[var(--dash-muted)]">
                    {agent.metrics.lastActiveAt
                      ? new Date(agent.metrics.lastActiveAt).toLocaleString()
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DashboardPanel>
    </div>
  );
}
