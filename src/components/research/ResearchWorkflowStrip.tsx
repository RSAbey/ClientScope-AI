import { RESEARCH_WORKFLOW_STEPS } from "@/constants/research";
import type { ResearchWorkflowStep } from "@/types/research";

export function ResearchWorkflowStrip({
  steps = RESEARCH_WORKFLOW_STEPS,
  active,
}: {
  steps?: typeof RESEARCH_WORKFLOW_STEPS;
  active?: ResearchWorkflowStep;
}) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
      {steps.map((step, index) => {
        const isActive = active === step.key;
        return (
          <li
            key={step.key}
            className={`rounded-xl border px-3 py-3 ${
              isActive
                ? "border-[var(--dash-accent)]/40 bg-[var(--dash-active)]"
                : "border-[var(--dash-border)] bg-[var(--dash-panel-soft)]"
            }`}
          >
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              Step {index + 1}
            </p>
            <p className="mt-1 text-sm font-semibold text-[var(--dash-text)]">{step.label}</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dash-muted)]">
              {step.description}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
