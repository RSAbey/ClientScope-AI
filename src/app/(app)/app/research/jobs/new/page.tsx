import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { CreateResearchJobForm } from "@/components/research/CreateResearchJobForm";
import { ResearchWorkflowStrip } from "@/components/research/ResearchWorkflowStrip";
import {
  ResearchSettingsService,
  SavedSearchService,
} from "@/modules/research/services";

export const metadata: Metadata = { title: "Create Research Job" };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ from?: string }> };

export default async function CreateResearchJobPage({ searchParams }: Props) {
  const settings = ResearchSettingsService.get();
  const { from } = await searchParams;
  const saved = from
    ? SavedSearchService.list().find((item) => item.id === from)
    : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <DashboardPageHeader
        title="Create Job"
        description="Define discovery criteria. The job enters the research queue immediately — collectors are not wired in this phase."
      />

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Pipeline
        </h2>
        <ResearchWorkflowStrip active="created" />
      </DashboardPanel>

      <DashboardPanel>
        <CreateResearchJobForm
          settings={settings}
          defaults={
            saved
              ? {
                  name: `${saved.name} (run)`,
                  industry: saved.criteria.industry,
                  location: saved.criteria.location,
                  country: saved.criteria.country,
                  province: saved.criteria.province,
                  district: saved.criteria.district,
                  minimumRating: saved.criteria.minimumRating,
                  maximumCompanies: saved.criteria.maximumCompanies,
                  priority: saved.priority,
                  businessSize: saved.criteria.businessSize,
                  sources: saved.criteria.sources,
                }
              : undefined
          }
        />
      </DashboardPanel>
    </div>
  );
}
