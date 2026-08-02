import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { ResearchJobForm } from "@/components/lead-intelligence/ResearchJobForm";
import { SavedSearchService } from "@/modules/lead-intelligence/services";

export const metadata: Metadata = { title: "Create Research Job" };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ from?: string }> };

export default async function CreateResearchJobPage({ searchParams }: Props) {
  const { from } = await searchParams;
  const saved = from ? await SavedSearchService.getById(from) : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <DashboardPageHeader
        title="Create Job"
        description="Define discovery criteria. The job enters the research queue immediately — no scraping in this sprint."
      />
      <DashboardPanel>
        <ResearchJobForm
          mode="create"
          defaults={
            saved
              ? {
                  name: `${saved.name} (run)`,
                  industry: saved.criteria.industry,
                  country: saved.criteria.country,
                  province: saved.criteria.province,
                  district: saved.criteria.district,
                  location: saved.criteria.location,
                  keywords: saved.criteria.keywords,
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
