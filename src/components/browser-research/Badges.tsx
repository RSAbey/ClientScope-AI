import {
  BROWSER_SESSION_STATUS_LABELS,
  ENGINE_STATE_LABELS,
  PIPELINE_STAGE_LABELS,
} from "@/constants/browser-research";
import { cn } from "@/lib/utils";
import type {
  BrowserSessionStatus,
  EngineState,
  LogLevel,
  PipelineStageResult,
} from "@/types/browser-research";

const SESSION_STYLES: Record<BrowserSessionStatus, string> = {
  idle: "border-zinc-500/30 bg-zinc-500/10 text-zinc-300",
  launching: "border-violet-500/30 bg-violet-500/10 text-violet-300",
  running: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  paused: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  navigating: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  closing: "border-orange-500/30 bg-orange-500/10 text-orange-300",
  closed: "border-zinc-500/30 bg-zinc-500/10 text-zinc-400",
  error: "border-rose-500/30 bg-rose-500/10 text-rose-300",
};

const ENGINE_STYLES: Record<EngineState, string> = {
  stopped: "border-zinc-500/30 bg-zinc-500/10 text-zinc-300",
  starting: "border-violet-500/30 bg-violet-500/10 text-violet-300",
  ready: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  busy: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  draining: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  error: "border-rose-500/30 bg-rose-500/10 text-rose-300",
};

const LOG_STYLES: Record<LogLevel, string> = {
  debug: "text-[var(--dash-muted)]",
  info: "text-cyan-300",
  warn: "text-amber-300",
  error: "text-rose-300",
};

export function SessionStatusBadge({ status }: { status: BrowserSessionStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        SESSION_STYLES[status]
      )}
    >
      {BROWSER_SESSION_STATUS_LABELS[status]}
    </span>
  );
}

export function EngineStateBadge({ state }: { state: EngineState }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        ENGINE_STYLES[state]
      )}
    >
      {ENGINE_STATE_LABELS[state]}
    </span>
  );
}

export function LogLevelLabel({ level }: { level: LogLevel }) {
  return (
    <span className={cn("text-[10px] font-semibold uppercase tracking-wider", LOG_STYLES[level])}>
      {level}
    </span>
  );
}

export function StageChip({ stage }: { stage: PipelineStageResult }) {
  const tone =
    stage.status === "completed"
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
      : stage.status === "running"
        ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
        : stage.status === "failed"
          ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
          : "border-[var(--dash-border)] bg-[var(--dash-panel-soft)] text-[var(--dash-muted)]";

  return (
    <span className={cn("rounded-lg border px-2 py-1 text-[10px] font-medium", tone)}>
      {PIPELINE_STAGE_LABELS[stage.stage]}
    </span>
  );
}
