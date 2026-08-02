import { runResearchAgentAction } from "@/modules/research-agent/actions";
import type { ResearchAgentRun } from "@/types/research-agent";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2.5 text-sm text-[var(--dash-text)] outline-none focus:ring-2 focus:ring-[var(--dash-accent)]";
const labelClass = "text-xs font-semibold uppercase tracking-widest text-[var(--dash-muted)]";
const btnPrimary =
  "inline-flex min-h-[40px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white disabled:opacity-60";

export function ResearchJobForm() {
  return (
    <form action={runResearchAgentAction} className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor="title" className={labelClass}>
          Job Title
        </label>
        <input
          id="title"
          name="title"
          defaultValue="URL Research"
          placeholder="Example Domain Probe"
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="targetUrl" className={labelClass}>
          Target URL
        </label>
        <input
          id="targetUrl"
          name="targetUrl"
          type="url"
          required
          defaultValue="https://example.com"
          placeholder="https://example.com"
          className={fieldClass}
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="notes" className={labelClass}>
          Notes (optional)
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={2}
          placeholder="Generic public page test — no Maps / business scraping"
          className={fieldClass}
        />
      </div>
      <div>
        <button type="submit" className={btnPrimary}>
          Run Research Agent
        </button>
      </div>
      <p className="self-center text-xs text-[var(--dash-muted)]">
        Opens URL via BrowserManager, reads HTML, extracts structured JSON.
      </p>
    </form>
  );
}

export function ResearchStatusBadge({ status }: { status: ResearchAgentRun["status"] }) {
  const styles: Record<ResearchAgentRun["status"], string> = {
    idle: "bg-slate-500/15 text-slate-300",
    running: "bg-amber-500/15 text-amber-300",
    completed: "bg-emerald-500/15 text-emerald-300",
    failed: "bg-rose-500/15 text-rose-300",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${styles[status]}`}
    >
      {status}
    </span>
  );
}
