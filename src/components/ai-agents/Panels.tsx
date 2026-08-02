import {
  AgentKindLabel,
  AgentLogLevelLabel,
  AgentStatusBadge,
  MemoryScopeLabel,
} from "@/components/ai-agents/Badges";
import { AgentControls } from "@/components/ai-agents/Actions";
import { AGENT_KIND_LABELS } from "@/constants/ai-agents";
import type {
  AgentEvent,
  AgentInstance,
  AgentMemoryEntry,
  AgentTask,
} from "@/types/ai-agents";

export function EmptyPanel({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-6 py-10 text-center">
      <p className="text-sm font-semibold text-[var(--dash-text)]">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--dash-muted)]">{description}</p>
    </div>
  );
}

export function AgentCards({ agents }: { agents: AgentInstance[] }) {
  if (agents.length === 0) {
    return (
      <EmptyPanel
        title="No agents registered"
        description="Bootstrap the AI Agent Framework to register Core, Sales, Research, Proposal, Email, and CEO agents."
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {agents.map((agent) => (
        <article
          key={agent.id}
          className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-panel)] p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                {agent.configuration.version}
              </p>
              <h3 className="mt-1 text-lg font-semibold text-[var(--dash-text)]">
                {AGENT_KIND_LABELS[agent.kind]}
              </h3>
              <p className="mt-1 text-xs text-[var(--dash-muted)]">
                {agent.configuration.description}
              </p>
            </div>
            <AgentStatusBadge status={agent.status} />
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {agent.configuration.capabilities.slice(0, 4).map((cap) => (
              <span
                key={cap}
                className="rounded-full border border-[var(--dash-border)] px-2 py-0.5 text-[10px] text-[var(--dash-text-soft)]"
              >
                {cap}
              </span>
            ))}
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-2 text-xs text-[var(--dash-muted)]">
            <div>
              <dt>Completed</dt>
              <dd className="text-[var(--dash-text)]">{agent.metrics.tasksCompleted}</dd>
            </div>
            <div>
              <dt>Failed</dt>
              <dd className="text-[var(--dash-text)]">{agent.metrics.tasksFailed}</dd>
            </div>
            <div>
              <dt>LLM</dt>
              <dd className="text-[var(--dash-text)]">
                {agent.configuration.settings.llmProvider}
              </dd>
            </div>
            <div>
              <dt>Browser</dt>
              <dd className="text-[var(--dash-text)]">
                {agent.configuration.settings.browserAccessEnabled ? "interface" : "off"}
              </dd>
            </div>
          </dl>

          <div className="mt-4 border-t border-[var(--dash-border)] pt-4">
            <AgentControls agentId={agent.id} status={agent.status} />
          </div>
        </article>
      ))}
    </div>
  );
}

export function TaskTable({ tasks }: { tasks: AgentTask[] }) {
  if (tasks.length === 0) {
    return (
      <EmptyPanel
        title="No tasks"
        description="Enqueue a task from the Agent Dashboard to exercise planning and execution stubs."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--dash-border)] text-[11px] uppercase tracking-widest text-[var(--dash-muted)]">
            <th className="px-3 py-3">Task</th>
            <th className="px-3 py-3">Agent</th>
            <th className="px-3 py-3">Status</th>
            <th className="px-3 py-3">Priority</th>
            <th className="px-3 py-3">Updated</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className="border-b border-[var(--dash-border)]/70 last:border-0">
              <td className="px-3 py-3 font-medium text-[var(--dash-text)]">{task.title}</td>
              <td className="px-3 py-3">
                <AgentKindLabel kind={task.agentKind} />
              </td>
              <td className="px-3 py-3 text-[var(--dash-text-soft)]">{task.status}</td>
              <td className="px-3 py-3">{task.priority}</td>
              <td className="px-3 py-3 text-xs text-[var(--dash-muted)]">
                {new Date(task.updatedAt).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MemoryList({ entries }: { entries: AgentMemoryEntry[] }) {
  if (entries.length === 0) {
    return (
      <EmptyPanel
        title="Memory empty"
        description="Write memory entries or run agent ticks with memory enabled."
      />
    );
  }

  return (
    <ul className="space-y-3">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium text-[var(--dash-text)]">{entry.key}</p>
            <MemoryScopeLabel scope={entry.scope} />
          </div>
          <p className="mt-1 text-xs text-[var(--dash-muted)]">Agent {entry.agentId}</p>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-black/20 p-2 text-xs text-[var(--dash-text-soft)]">
            {typeof entry.value === "string"
              ? entry.value
              : JSON.stringify(entry.value, null, 2)}
          </pre>
        </li>
      ))}
    </ul>
  );
}

export function AgentEventStream({ events }: { events: AgentEvent[] }) {
  if (events.length === 0) {
    return (
      <EmptyPanel
        title="No agent events"
        description="Enqueue and tick tasks to populate the agent event bus."
      />
    );
  }

  return (
    <ul className="max-h-[36rem] space-y-2 overflow-y-auto font-mono text-xs">
      {events.map((event) => (
        <li
          key={event.id}
          className="rounded-lg border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <AgentLogLevelLabel level={event.level} />
            <span className="text-[var(--dash-muted)]">
              {new Date(event.createdAt).toLocaleTimeString()}
            </span>
          </div>
          <p className="mt-1 text-[10px] uppercase tracking-wider text-[var(--dash-muted)]">
            {event.type}
          </p>
          <p className="mt-1 text-[var(--dash-text-soft)]">{event.message}</p>
        </li>
      ))}
    </ul>
  );
}
