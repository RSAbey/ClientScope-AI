import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import {
  RESEARCH_PRIORITY_LABELS,
  RESEARCH_SOURCE_LABELS,
} from "@/constants/research";
import { updateResearchSettingsAction } from "@/modules/research/actions";
import { ResearchSettingsService } from "@/modules/research/services";
import {
  RESEARCH_PRIORITIES,
  RESEARCH_SOURCE_KEYS,
} from "@/types/research";

export const metadata: Metadata = { title: "Research Settings" };
export const dynamic = "force-dynamic";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2.5 text-sm text-[var(--dash-text)] outline-none focus:ring-2 focus:ring-[var(--dash-accent)]";
const labelClass = "text-xs font-semibold uppercase tracking-widest text-[var(--dash-muted)]";

export default function ResearchSettingsPage() {
  const settings = ResearchSettingsService.get();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <DashboardPageHeader
        title="Research Settings"
        description="Defaults for new jobs, concurrency, and notifications. Scalable for multi-worker deployments later."
      />

      <DashboardPanel>
        <form action={updateResearchSettingsAction} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="defaultMaxCompanies" className={labelClass}>
                Default Max Companies
              </label>
              <input
                id="defaultMaxCompanies"
                name="defaultMaxCompanies"
                type="number"
                min={1}
                max={500}
                defaultValue={settings.defaultMaxCompanies}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="maxConcurrentJobs" className={labelClass}>
                Max Concurrent Jobs
              </label>
              <input
                id="maxConcurrentJobs"
                name="maxConcurrentJobs"
                type="number"
                min={1}
                max={10}
                defaultValue={settings.maxConcurrentJobs}
                className={fieldClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="defaultPriority" className={labelClass}>
                Default Priority
              </label>
              <select
                id="defaultPriority"
                name="defaultPriority"
                defaultValue={settings.defaultPriority}
                className={fieldClass}
              >
                {RESEARCH_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {RESEARCH_PRIORITY_LABELS[priority]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <fieldset>
            <legend className={labelClass}>Default Sources</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {RESEARCH_SOURCE_KEYS.map((key) => (
                <label
                  key={key}
                  className="flex items-center gap-3 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-3 text-sm text-[var(--dash-text-soft)]"
                >
                  <input
                    type="checkbox"
                    name="sources"
                    value={key}
                    defaultChecked={settings.defaultSources.includes(key)}
                    className="h-4 w-4 accent-[var(--dash-accent)]"
                  />
                  {RESEARCH_SOURCE_LABELS[key]}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="flex items-center gap-3 text-sm text-[var(--dash-text-soft)]">
            <input
              type="checkbox"
              name="autoPauseOnFailure"
              defaultChecked={settings.autoPauseOnFailure}
              className="h-4 w-4 accent-[var(--dash-accent)]"
            />
            Auto-pause queue on collector failure
          </label>

          <label className="flex items-center gap-3 text-sm text-[var(--dash-text-soft)]">
            <input
              type="checkbox"
              name="notifyOnComplete"
              defaultChecked={settings.notifyOnComplete}
              className="h-4 w-4 accent-[var(--dash-accent)]"
            />
            Notify when a job completes
          </label>

          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 text-sm font-semibold text-white"
          >
            Save Settings
          </button>
          <p className="text-xs text-[var(--dash-muted)]">
            Last updated: {new Date(settings.updatedAt).toLocaleString()}
          </p>
        </form>
      </DashboardPanel>
    </div>
  );
}
