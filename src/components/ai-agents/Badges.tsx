import {
  AGENT_KIND_LABELS,
  AGENT_STATUS_LABELS,
  MEMORY_SCOPE_LABELS,
} from "@/constants/ai-agents";
import { cn } from "@/lib/utils";
import type {
  AgentKind,
  AgentLogLevel,
  AgentStatus,
  MemoryScope,
} from "@/types/ai-agents";

const STATUS_STYLES: Record<AgentStatus, string> = {
  idle: "border-zinc-500/30 bg-zinc-500/10 text-zinc-300",
  configuring: "border-violet-500/30 bg-violet-500/10 text-violet-300",
  planning: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  running: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  observing: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  paused: "border-orange-500/30 bg-orange-500/10 text-orange-300",
  completed: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  failed: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  cancelled: "border-zinc-500/30 bg-zinc-500/10 text-zinc-400",
};

const LOG_STYLES: Record<AgentLogLevel, string> = {
  debug: "text-[var(--dash-muted)]",
  info: "text-cyan-300",
  warn: "text-amber-300",
  error: "text-rose-300",
};

export function AgentStatusBadge({ status }: { status: AgentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        STATUS_STYLES[status]
      )}
    >
      {AGENT_STATUS_LABELS[status]}
    </span>
  );
}

export function AgentKindLabel({ kind }: { kind: AgentKind }) {
  return <span className="text-sm font-medium text-[var(--dash-text)]">{AGENT_KIND_LABELS[kind]}</span>;
}

export function MemoryScopeLabel({ scope }: { scope: MemoryScope }) {
  return (
    <span className="rounded-full border border-[var(--dash-border)] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[var(--dash-muted)]">
      {MEMORY_SCOPE_LABELS[scope]}
    </span>
  );
}

export function AgentLogLevelLabel({ level }: { level: AgentLogLevel }) {
  return (
    <span className={cn("text-[10px] font-semibold uppercase tracking-wider", LOG_STYLES[level])}>
      {level}
    </span>
  );
}
