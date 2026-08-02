import type { Metadata } from "next";
import Link from "next/link";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { PassFailBadge } from "@/components/browser-health/Panels";
import {
  ExtractFromHtmlForm,
  ExtractFromUrlForm,
} from "@/components/lead-extraction/Actions";
import {
  ConfidencePanel,
  ExtractedFieldsPanel,
  ExtractionPreview,
  JsonPreviewPanel,
  ValidationPanel,
} from "@/components/lead-extraction/Panels";
import { BrowserHealthDiagnostics } from "@/modules/browser-research/browser-health";
import { LeadExtractionEngine } from "@/modules/lead-extraction/engine";

export const metadata: Metadata = { title: "Lead Extraction" };
export const dynamic = "force-dynamic";
export const maxDuration = 120;

export default function LeadExtractionPage() {
  const run = LeadExtractionEngine.getCurrentRun();
  const healthy = BrowserHealthDiagnostics.isHealthy();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Lead Extraction Engine"
        description="Universal DOM-based lead extraction for any website — company, contact, phone, email, address, social, category, rating, scoring, normalization, and duplicate detection. No AI. No Maps hardcoding."
      />

      <DashboardPanel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Fetch Any URL
          </h2>
          <PassFailBadge status={healthy ? "PASS" : "FAIL"} />
        </div>
        {healthy ? (
          <ExtractFromUrlForm />
        ) : (
          <p className="text-sm text-[var(--dash-muted)]">
            URL fetch is locked until Browser Health passes.{" "}
            <Link href="/app/engine/health" className="text-[var(--dash-accent)] hover:underline">
              Open Browser Health
            </Link>
            . HTML paste below still works without the browser.
          </p>
        )}
      </DashboardPanel>

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Or Paste HTML
        </h2>
        <ExtractFromHtmlForm />
      </DashboardPanel>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Extraction Preview
        </h2>
        <ExtractionPreview run={run} />
      </div>

      {run?.result ? (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <DashboardPanel>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                Extracted Fields
              </h2>
              <ExtractedFieldsPanel result={run.result} />
            </DashboardPanel>
            <DashboardPanel>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                Confidence
              </h2>
              <ConfidencePanel fields={run.result.fieldConfidences} />
            </DashboardPanel>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <DashboardPanel>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                Validation
              </h2>
              <ValidationPanel validation={run.validation} />
            </DashboardPanel>
            <DashboardPanel>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                Duplicates
              </h2>
              {run.duplicates.length ? (
                <ul className="space-y-2 text-sm text-[var(--dash-text-soft)]">
                  {run.duplicates.map((d) => (
                    <li
                      key={`${d.existingId}-${d.reason}`}
                      className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2"
                    >
                      {d.companyName} · {d.reason} · {Math.round(d.similarity * 100)}%
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[var(--dash-muted)]">No duplicates detected.</p>
              )}
            </DashboardPanel>
          </div>

          <DashboardPanel>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              JSON Preview
            </h2>
            <JsonPreviewPanel json={run.structuredJson} />
          </DashboardPanel>
        </>
      ) : null}
    </div>
  );
}
