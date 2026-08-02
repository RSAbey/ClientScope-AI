import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { RecommendationGrid } from "@/components/lead-intelligence/RecommendationCards";
import { AiRecommendationService } from "@/modules/lead-intelligence/services";

export const metadata: Metadata = { title: "AI Recommendations" };
export const dynamic = "force-dynamic";

export default async function AiRecommendationsPage() {
  const items = await AiRecommendationService.list();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="AI Recommendations"
        description="Prioritized solution recommendations with confidence scores and estimated project budgets. Architecture placeholders — scoring engine comes later."
      />
      <DashboardPanel className="!bg-transparent !border-0 !p-0 !shadow-none">
        <RecommendationGrid items={items} />
      </DashboardPanel>
    </div>
  );
}
