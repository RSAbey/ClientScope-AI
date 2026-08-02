import {
  advanceResearchQueueAction,
  cancelResearchJobFormAction,
  deleteResearchJobAction,
  pauseResearchJobFormAction,
  resumeResearchJobFormAction,
} from "@/modules/lead-intelligence/actions";

export function AdvanceQueueButton({ label = "Advance Queue Worker" }: { label?: string }) {
  return (
    <form action={advanceResearchQueueAction}>
      <button
        type="submit"
        className="inline-flex min-h-[40px] items-center rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 text-sm font-medium text-[var(--dash-text)] transition hover:bg-[var(--dash-hover)]"
      >
        {label}
      </button>
    </form>
  );
}

export function JobControlButtons({
  jobId,
  status,
  showDelete = false,
}: {
  jobId: string;
  status: string;
  showDelete?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {(status === "running" || status === "pending" || status === "waiting") && (
        <form action={pauseResearchJobFormAction}>
          <input type="hidden" name="jobId" value={jobId} />
          <button
            type="submit"
            className="inline-flex min-h-[36px] items-center rounded-lg border border-[var(--dash-border)] px-3 text-xs font-medium text-[var(--dash-text-soft)] hover:bg-[var(--dash-hover)]"
          >
            Pause
          </button>
        </form>
      )}
      {status === "paused" && (
        <form action={resumeResearchJobFormAction}>
          <input type="hidden" name="jobId" value={jobId} />
          <button
            type="submit"
            className="inline-flex min-h-[36px] items-center rounded-lg border border-[var(--dash-border)] px-3 text-xs font-medium text-[var(--dash-text-soft)] hover:bg-[var(--dash-hover)]"
          >
            Resume
          </button>
        </form>
      )}
      {!["completed", "cancelled", "failed"].includes(status) && (
        <form action={cancelResearchJobFormAction}>
          <input type="hidden" name="jobId" value={jobId} />
          <button
            type="submit"
            className="inline-flex min-h-[36px] items-center rounded-lg border border-rose-500/30 px-3 text-xs font-medium text-rose-300 hover:bg-rose-500/10"
          >
            Cancel
          </button>
        </form>
      )}
      {showDelete && (
        <form action={deleteResearchJobAction}>
          <input type="hidden" name="jobId" value={jobId} />
          <button
            type="submit"
            className="inline-flex min-h-[36px] items-center rounded-lg border border-rose-500/40 px-3 text-xs font-medium text-rose-200 hover:bg-rose-500/15"
          >
            Delete
          </button>
        </form>
      )}
    </div>
  );
}
