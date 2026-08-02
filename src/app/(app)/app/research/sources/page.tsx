import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { toggleResearchSourceFormAction } from "@/modules/research/actions";
import { ResearchSourceService } from "@/modules/research/services";

export const metadata: Metadata = { title: "Research Sources" };
export const dynamic = "force-dynamic";

export default function ResearchSourcesPage() {
  const sources = ResearchSourceService.list();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <DashboardPageHeader
        title="Research Sources"
        description="Configured discovery channels. Collectors are intentionally not implemented in this architecture phase."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {sources.map((source) => (
          <DashboardPanel key={source.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[var(--dash-text)]">
                  {source.name}
                </h2>
                <p className="mt-2 text-sm text-[var(--dash-muted)]">{source.description}</p>
              </div>
              <span
                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                  source.enabled
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-zinc-500/30 bg-zinc-500/10 text-zinc-400"
                }`}
              >
                {source.enabled ? "Enabled" : "Disabled"}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--dash-border)] pt-4">
              <p className="text-xs text-[var(--dash-muted)]">
                Collector ready: {source.collectorReady ? "Yes" : "No (architecture stub)"}
              </p>
              <form action={toggleResearchSourceFormAction}>
                <input type="hidden" name="key" value={source.key} />
                <input
                  type="hidden"
                  name="enabled"
                  value={source.enabled ? "false" : "true"}
                />
                <button
                  type="submit"
                  className="rounded-lg border border-[var(--dash-border)] px-3 py-1.5 text-xs font-medium text-[var(--dash-text-soft)] hover:bg-[var(--dash-hover)]"
                >
                  {source.enabled ? "Disable" : "Enable"}
                </button>
              </form>
            </div>
          </DashboardPanel>
        ))}
      </div>
    </div>
  );
}
