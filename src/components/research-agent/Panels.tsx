import type { ReactNode } from "react";

import { ResearchStatusBadge } from "@/components/research-agent/Actions";
import type {
  ExtractedPageData,
  ResearchAgentRun,
  ResearchAgentThought,
  ResearchExecutionStep,
  ResearchValidationResult,
} from "@/types/research-agent";

export function ResearchRunSummary({ run }: { run: ResearchAgentRun | null }) {
  if (!run) {
    return (
      <p className="text-sm text-[var(--dash-muted)]">
        No research run yet. Enter any public URL and run the agent.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <SummaryCard label="Current Task" value={run.job.title} sub={run.job.id} />
      <SummaryCard
        label="Current URL"
        value={run.currentUrl || run.job.targetUrl}
        sub={run.currentTitle || "—"}
      />
      <SummaryCard
        label="Status"
        value={<ResearchStatusBadge status={run.status} />}
        sub={run.errorMessage || run.sessionId || "—"}
      />
      <SummaryCard
        label="Validation"
        value={
          run.validation
            ? `${run.validation.passed ? "Passed" : "Warnings"} · ${run.validation.score}`
            : "—"
        }
        sub={run.completedAt ? `Done ${new Date(run.completedAt).toLocaleString()}` : "—"}
      />
    </div>
  );
}

function SummaryCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: ReactNode;
  sub: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] p-4">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
        {label}
      </p>
      <div className="mt-2 truncate text-sm font-semibold text-[var(--dash-text)]">{value}</div>
      <p className="mt-1 truncate text-xs text-[var(--dash-muted)]">{sub}</p>
    </div>
  );
}

export function ExecutionStepsPanel({ steps }: { steps: ResearchExecutionStep[] }) {
  return (
    <ol className="space-y-2">
      {steps.map((step, index) => (
        <li
          key={step.key}
          className="flex items-start gap-3 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2.5"
        >
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--dash-active)] text-[11px] font-bold text-[var(--dash-accent)]">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium text-[var(--dash-text)]">{step.label}</p>
              <StepStatus status={step.status} />
            </div>
            {step.thought ? (
              <p className="mt-1 text-xs text-[var(--dash-muted)]">{step.thought}</p>
            ) : null}
            {step.error ? (
              <p className="mt-1 text-xs text-rose-300">{step.error}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

function StepStatus({ status }: { status: ResearchExecutionStep["status"] }) {
  const color: Record<ResearchExecutionStep["status"], string> = {
    pending: "text-[var(--dash-muted)]",
    running: "text-amber-300",
    completed: "text-emerald-300",
    failed: "text-rose-300",
    skipped: "text-slate-400",
  };
  return (
    <span className={`text-[10px] font-semibold uppercase tracking-wide ${color[status]}`}>
      {status}
    </span>
  );
}

export function AgentThoughtsPanel({ thoughts }: { thoughts: ResearchAgentThought[] }) {
  if (!thoughts.length) {
    return <p className="text-sm text-[var(--dash-muted)]">No agent thoughts yet.</p>;
  }
  return (
    <ul className="max-h-[28rem] space-y-2 overflow-auto">
      {thoughts.map((t) => (
        <li
          key={t.id}
          className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2"
        >
          <p className="text-[10px] uppercase tracking-widest text-[var(--dash-muted)]">
            {t.stepKey || "system"} · {new Date(t.createdAt).toLocaleTimeString()}
          </p>
          <p className="mt-1 text-sm text-[var(--dash-text-soft)]">{t.message}</p>
        </li>
      ))}
    </ul>
  );
}

export function ExtractedDataPanel({ data }: { data: ExtractedPageData | null }) {
  if (!data) {
    return <p className="text-sm text-[var(--dash-muted)]">No extracted data yet.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Title" value={data.title || "—"} />
        <Field label="Meta Description" value={data.metaDescription || "—"} />
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Headings" value={data.stats.headingCount} />
        <Stat label="Links" value={data.stats.linkCount} />
        <Stat label="Images" value={data.stats.imageCount} />
        <Stat label="HTML chars" value={data.stats.htmlLength} />
      </div>
      <Section title="Headings (sample)">
        <ul className="space-y-1 text-sm text-[var(--dash-text-soft)]">
          {data.headings.slice(0, 12).map((h, i) => (
            <li key={`${h.level}-${i}`}>
              <span className="text-[var(--dash-muted)]">H{h.level}</span> {h.text}
            </li>
          ))}
          {!data.headings.length ? <li className="text-[var(--dash-muted)]">None</li> : null}
        </ul>
      </Section>
      <Section title="Links (sample)">
        <ul className="space-y-1 text-sm text-[var(--dash-text-soft)]">
          {data.links.slice(0, 10).map((l) => (
            <li key={l.href} className="truncate">
              <span className="text-[var(--dash-muted)]">{l.text.slice(0, 40)}</span> → {l.href}
            </li>
          ))}
          {!data.links.length ? <li className="text-[var(--dash-muted)]">None</li> : null}
        </ul>
      </Section>
      <Section title="Images (sample)">
        <ul className="space-y-1 text-sm text-[var(--dash-text-soft)]">
          {data.images.slice(0, 8).map((img) => (
            <li key={img.src} className="truncate">
              {img.alt || "(no alt)"} → {img.src}
            </li>
          ))}
          {!data.images.length ? <li className="text-[var(--dash-muted)]">None</li> : null}
        </ul>
      </Section>
    </div>
  );
}

export function ValidationPanel({
  validation,
}: {
  validation: ResearchValidationResult | null;
}) {
  if (!validation) {
    return <p className="text-sm text-[var(--dash-muted)]">No validation result yet.</p>;
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-[var(--dash-text)]">
        Score <span className="font-semibold">{validation.score}</span> ·{" "}
        {validation.passed ? "All checks passed" : "Some checks failed / warnings"}
      </p>
      <ul className="space-y-2">
        {validation.checks.map((c) => (
          <li
            key={c.name}
            className="flex items-start gap-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2 text-sm"
          >
            <span className={c.passed ? "text-emerald-300" : "text-rose-300"}>
              {c.passed ? "✓" : "✗"}
            </span>
            <div>
              <p className="font-medium text-[var(--dash-text)]">{c.name}</p>
              <p className="text-xs text-[var(--dash-muted)]">{c.message}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StructuredJsonPanel({ json }: { json: Record<string, unknown> | null }) {
  if (!json) {
    return <p className="text-sm text-[var(--dash-muted)]">No structured JSON yet.</p>;
  }
  return (
    <pre className="max-h-[32rem] overflow-auto rounded-xl border border-[var(--dash-border)] bg-black/20 p-3 font-mono text-[11px] text-[var(--dash-text-soft)]">
      {JSON.stringify(json, null, 2)}
    </pre>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
        {label}
      </p>
      <p className="mt-1 text-sm text-[var(--dash-text)]">{value}</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2">
      <p className="text-[10px] uppercase tracking-widest text-[var(--dash-muted)]">{label}</p>
      <p className="mt-1 text-lg font-semibold text-[var(--dash-text)]">{value}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
        {title}
      </h3>
      {children}
    </div>
  );
}
