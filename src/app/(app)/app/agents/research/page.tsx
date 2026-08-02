import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { BrowserHealthGate } from "@/components/browser-health/Panels";
import { ResearchJobForm } from "@/components/research-agent/Actions";
import {
  AgentThoughtsPanel,
  ExecutionStepsPanel,
  ExtractedDataPanel,
  ResearchRunSummary,
  StructuredJsonPanel,
  ValidationPanel,
} from "@/components/research-agent/Panels";
import { BrowserHealthDiagnostics } from "@/modules/browser-research/browser-health";
import { ResearchAgent } from "@/modules/research-agent/agent";
import { ResearchMemory } from "@/modules/research-agent/memory";

export const metadata: Metadata = { title: "Research Agent" };
export const dynamic = "force-dynamic";
export const maxDuration = 120;

export default function ResearchAgentPage() {
  const healthy = BrowserHealthDiagnostics.isHealthy();
  if (!healthy) {
    return <BrowserHealthGate healthy={false}>{null}</BrowserHealthGate>;
  }

  const run = ResearchAgent.getCurrentRun();
  const memory = run ? ResearchMemory.list(run.id) : [];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Research Agent"
        description="Working browser-intelligence agent — plan, session via BrowserManager, navigate, observe, read HTML, extract, validate, return JSON. No Maps, CRM, or proposals."
      />

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Run Research Job
        </h2>
        <ResearchJobForm />
      </DashboardPanel>

      <ResearchRunSummary run={run} />

      {run ? (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <DashboardPanel>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                Execution Steps
              </h2>
              <ExecutionStepsPanel steps={run.steps} />
            </DashboardPanel>
            <DashboardPanel>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                Agent Thoughts
              </h2>
              <AgentThoughtsPanel thoughts={run.thoughts} />
            </DashboardPanel>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <DashboardPanel>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                Extracted Data
              </h2>
              <ExtractedDataPanel data={run.extractedData} />
            </DashboardPanel>
            <DashboardPanel>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                Validation Result
              </h2>
              <ValidationPanel validation={run.validation} />
            </DashboardPanel>
          </div>

          <DashboardPanel>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              Structured JSON
            </h2>
            <StructuredJsonPanel json={run.structuredJson} />
          </DashboardPanel>

          {memory.length > 0 ? (
            <DashboardPanel>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                Research Memory ({memory.length})
              </h2>
              <ul className="space-y-2 text-sm text-[var(--dash-text-soft)]">
                {memory.map((m) => (
                  <li
                    key={m.id}
                    className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2"
                  >
                    <span className="font-medium text-[var(--dash-text)]">{m.key}</span>
                    <span className="ml-2 text-xs text-[var(--dash-muted)]">
                      {typeof m.value === "object"
                        ? JSON.stringify(m.value).slice(0, 120)
                        : String(m.value)}
                    </span>
                  </li>
                ))}
              </ul>
            </DashboardPanel>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
