import { RESEARCH_STATUS_LABELS } from "@/constants/research";
import { cn } from "@/lib/utils";
import type { ResearchJobStatus, ResearchPriority } from "@/types/research";
import { RESEARCH_PRIORITY_LABELS } from "@/constants/research";

const STATUS_STYLES: Record<ResearchJobStatus, string> = {
  pending: "border-zinc-500/30 bg-zinc-500/10 text-zinc-300",
  waiting: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  running: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  paused: "border-orange-500/30 bg-orange-500/10 text-orange-300",
  completed: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  cancelled: "border-zinc-500/30 bg-zinc-500/10 text-zinc-400",
  failed: "border-rose-500/30 bg-rose-500/10 text-rose-300",
};

const PRIORITY_STYLES: Record<ResearchPriority, string> = {
  low: "text-[var(--dash-muted)]",
  medium: "text-[var(--dash-text-soft)]",
  high: "text-amber-400",
  urgent: "text-rose-400",
};

export function ResearchStatusBadge({ status }: { status: ResearchJobStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        STATUS_STYLES[status]
      )}
    >
      {RESEARCH_STATUS_LABELS[status]}
    </span>
  );
}

export function ResearchPriorityLabel({ priority }: { priority: ResearchPriority }) {
  return (
    <span className={cn("text-xs font-medium capitalize", PRIORITY_STYLES[priority])}>
      {RESEARCH_PRIORITY_LABELS[priority]}
    </span>
  );
}

export function formatDuration(ms: number | null): string {
  if (ms == null) return "—";
  if (ms < 1000) return `${ms}ms`;
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return `${minutes}m ${rem}s`;
}

export function formatRelativeTime(iso: string): string {
  const diff = Date.now() - +new Date(iso);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
