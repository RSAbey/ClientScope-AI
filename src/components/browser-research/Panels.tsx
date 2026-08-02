import {
  EngineStateBadge,
  LogLevelLabel,
  SessionStatusBadge,
  StageChip,
} from "@/components/browser-research/Badges";
import {
  NavigateForm,
  SessionActions,
} from "@/components/browser-research/Actions";
import type {
  BrowserEvent,
  BrowserQueueItem,
  BrowserSession,
  LeadValidationRun,
  ResearchPipelineRun,
} from "@/types/browser-research";

export function EmptyPanel({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-6 py-10 text-center">
      <p className="text-sm font-semibold text-[var(--dash-text)]">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--dash-muted)]">{description}</p>
    </div>
  );
}

export function SessionCards({ sessions }: { sessions: BrowserSession[] }) {
  if (sessions.length === 0) {
    return (
      <EmptyPanel
        title="No browser sessions"
        description="Create a session to reserve an architecture slot. Playwright is not wired in this sprint."
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {sessions.map((session) => (
        <article
          key={session.id}
          className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-panel)] p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                {session.id}
              </p>
              <h3 className="mt-1 text-lg font-semibold text-[var(--dash-text)]">
                {session.label}
              </h3>
            </div>
            <SessionStatusBadge status={session.status} />
          </div>
          <dl className="mt-4 space-y-2 text-xs text-[var(--dash-muted)]">
            <div className="flex justify-between gap-2">
              <dt>URL</dt>
              <dd className="truncate text-right text-[var(--dash-text-soft)]">
                {session.currentUrl || session.targetUrl || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>Adapter</dt>
              <dd>{session.adapterName || "null-adapter"}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>Job</dt>
              <dd>{session.jobId || "—"}</dd>
            </div>
          </dl>
          {session.errorMessage && (
            <p className="mt-3 text-xs text-rose-300">{session.errorMessage}</p>
          )}
          <div className="mt-4 space-y-3 border-t border-[var(--dash-border)] pt-4">
            <SessionActions sessionId={session.id} status={session.status} />
            {!["closed", "closing", "error"].includes(session.status) && (
              <NavigateForm sessionId={session.id} />
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

export function EventStream({ events }: { events: BrowserEvent[] }) {
  if (events.length === 0) {
    return (
      <EmptyPanel
        title="No events yet"
        description="Start the engine or create a session to populate the event bus."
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
            <LogLevelLabel level={event.level} />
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

export function PipelineRunCards({ runs }: { runs: ResearchPipelineRun[] }) {
  if (runs.length === 0) {
    return (
      <EmptyPanel
        title="No pipeline runs"
        description="Dispatch a research job to create a staged pipeline run."
      />
    );
  }

  return (
    <div className="space-y-4">
      {runs.map((run) => (
        <article
          key={run.id}
          className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-panel)] p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                {run.id}
              </p>
              <p className="mt-1 text-sm text-[var(--dash-text)]">
                Job {run.jobId || "—"} · Session {run.sessionId || "—"}
              </p>
            </div>
            <span className="rounded-full border border-[var(--dash-border)] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[var(--dash-text-soft)]">
              {run.status}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {run.stages.map((stage) => (
              <StageChip key={stage.stage} stage={stage} />
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

export function QueueList({ items }: { items: BrowserQueueItem[] }) {
  if (items.length === 0) {
    return (
      <EmptyPanel
        title="Browser queue empty"
        description="Dispatched research tasks appear here for future automation workers."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--dash-border)] text-[11px] uppercase tracking-widest text-[var(--dash-muted)]">
            <th className="px-3 py-3">Action</th>
            <th className="px-3 py-3">Status</th>
            <th className="px-3 py-3">Priority</th>
            <th className="px-3 py-3">Job</th>
            <th className="px-3 py-3">URL</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-[var(--dash-border)]/70 last:border-0">
              <td className="px-3 py-3 text-[var(--dash-text)]">{item.action}</td>
              <td className="px-3 py-3 text-[var(--dash-text-soft)]">{item.status}</td>
              <td className="px-3 py-3">{item.priority}</td>
              <td className="px-3 py-3 text-xs text-[var(--dash-muted)]">
                {item.jobId || "—"}
              </td>
              <td className="px-3 py-3 max-w-[14rem] truncate text-xs">
                {item.targetUrl || "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ValidationCards({ runs }: { runs: LeadValidationRun[] }) {
  if (runs.length === 0) {
    return (
      <EmptyPanel
        title="No validation runs"
        description="Run the lead validation pipeline to exercise rule stubs."
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {runs.map((run) => (
        <article
          key={run.id}
          className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-panel)] p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-[var(--dash-text)]">{run.companyName}</h3>
              <p className="mt-1 text-xs text-[var(--dash-muted)]">Score {run.totalScore}</p>
            </div>
            <span className="text-[11px] font-semibold uppercase text-[var(--dash-text-soft)]">
              {run.status}
            </span>
          </div>
          <ul className="mt-3 space-y-1 text-xs text-[var(--dash-muted)]">
            {run.results.slice(0, 4).map((result) => (
              <li key={result.check}>
                {result.passed ? "✓" : "✗"} {result.message}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

export { EngineStateBadge };
