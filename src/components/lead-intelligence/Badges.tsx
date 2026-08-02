import {
  LEAD_STATUS_LABELS,
  RESEARCH_PRIORITY_LABELS,
  RESEARCH_STATUS_LABELS,
} from "@/constants/lead-intelligence";
import { cn } from "@/lib/utils";
import type {
  LeadStatus,
  RecommendationPriority,
  ResearchJobStatus,
  ResearchPriority,
} from "@/types/lead-intelligence";

const STATUS_STYLES: Record<ResearchJobStatus, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-300",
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

const LEAD_STYLES: Record<LeadStatus, string> = {
  new: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  qualified: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  contacted: "border-violet-500/30 bg-violet-500/10 text-violet-300",
  nurturing: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  converted: "border-emerald-500/40 bg-emerald-500/15 text-emerald-200",
  disqualified: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  archived: "border-zinc-500/30 bg-zinc-500/10 text-zinc-400",
};

const REC_STYLES: Record<RecommendationPriority, string> = {
  high: "border-rose-500/40 bg-gradient-to-br from-rose-500/15 to-transparent",
  medium: "border-amber-500/40 bg-gradient-to-br from-amber-500/15 to-transparent",
  low: "border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-transparent",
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

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        LEAD_STYLES[status]
      )}
    >
      {LEAD_STATUS_LABELS[status]}
    </span>
  );
}

export function recommendationCardClass(priority: RecommendationPriority) {
  return REC_STYLES[priority];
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
  return `${Math.floor(hours / 24)}d ago`;
}

export function formatLkr(amount: number | null): string {
  if (amount == null) return "—";
  return `LKR ${amount.toLocaleString("en-LK")}`;
}
