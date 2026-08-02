import type { Metadata } from "next";
import Link from "next/link";

import { DashboardIcon } from "@/components/app-shell/DashboardIcon";
import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import {
  EnqueueTaskForm,
  TickAgentButton,
} from "@/components/ai-agents/Actions";
import { AgentCards, AgentEventStream, TaskTable } from "@/components/ai-agents/Panels";
import { AiAgentFramework } from "@/modules/ai-agents/framework";

export const metadata: Metadata = { title: "AI Agents" };
export const dynamic = "force-dynamic";

export default function AgentDashboardPage() {
  const metrics = AiAgentFramework.getMetrics();
  const agents = AiAgentFramework.manager.listAgents();
  const queued = AiAgentFramework.queue.listQueued().slice(0, 6);
  const events = AiAgentFramework.events.list(8);

  const cards = [
    { label: "Agents", value: String(metrics.agentsTotal), icon: "agent" as const },
    { label: "Running", value: String(metrics.agentsRunning), icon: "jobs" as const },
    { label: "Queued Tasks", value: String(metrics.tasksQueued), icon: "queue" as const },
    { label: "Completed", value: String(metrics.tasksCompleted), icon: "history" as const },
    { label: "Memory", value: String(metrics.memoryEntries), icon: "memory" as const },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="AI Agents"
        description="Enterprise AI Agent Framework — configuration, memory, planning, execution, and observation. Working Research Agent lives under Research Agent."
        actions={<TickAgentButton label="Run Framework Tick" />}
      />

      <p className="text-xs text-[var(--dash-muted)]">
        Framework: {metrics.frameworkStatus} · Browser bridge available=
        {String(metrics.browserBridgeAvailable)} ·{" "}
        <Link href="/app/agents/research" className="text-[var(--dash-accent)] hover:underline">
          Open Research Agent (Sprint 06)
        </Link>
      </p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <DashboardPanel key={card.label} className="!p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-widest text-[var(--dash-muted)]">
                  {card.label}
                </p>
                <p className="mt-3 text-2xl font-bold text-[var(--dash-text)]">{card.value}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--dash-active)] text-[var(--dash-accent)]">
                <DashboardIcon name={card.icon} />
              </div>
            </div>
          </DashboardPanel>
        ))}
      </div>

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Registered Agents
        </h2>
        <AgentCards agents={agents} />
      </DashboardPanel>

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Enqueue Task
          </h2>
          <EnqueueTaskForm />
        </DashboardPanel>
        <DashboardPanel>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              Event Stream
            </h2>
            <Link href="/app/agents/logs" className="text-xs text-[var(--dash-accent)] hover:underline">
              Logs
            </Link>
          </div>
          <AgentEventStream events={events} />
        </DashboardPanel>
      </div>

      <DashboardPanel>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Queued Tasks
          </h2>
          <Link href="/app/agents/queued" className="text-xs text-[var(--dash-accent)] hover:underline">
            View all
          </Link>
        </div>
        <TaskTable tasks={queued} />
      </DashboardPanel>
    </div>
  );
}
