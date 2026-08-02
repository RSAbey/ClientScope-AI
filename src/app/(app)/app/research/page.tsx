import type { Metadata } from "next";

import { ResearchDashboardView } from "@/components/research/ResearchDashboardView";
import {
  ResearchJobService,
  ResearchLogService,
  ResearchMetricsService,
} from "@/modules/research/services";

export const metadata: Metadata = { title: "Research Center" };

export const dynamic = "force-dynamic";

export default function ResearchDashboardPage() {
  const metrics = ResearchMetricsService.getDashboardMetrics();
  const jobs = ResearchJobService.list();
  const logs = ResearchLogService.list(20);

  return <ResearchDashboardView metrics={metrics} jobs={jobs} logs={logs} />;
}
