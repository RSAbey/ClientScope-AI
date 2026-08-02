import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { ResearchJobForm } from "@/components/lead-intelligence/ResearchJobForm";
import { ResearchJobService } from "@/modules/lead-intelligence/services";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const job = await ResearchJobService.getById(id);
  return { title: job ? `Edit ${job.name}` : "Edit Job" };
}

export default async function EditResearchJobPage({ params }: Props) {
  const { id } = await params;
  const job = await ResearchJobService.getById(id);
  if (!job) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <DashboardPageHeader
        title="Edit Job"
        description={`Update criteria for “${job.name}”.`}
      />
      <DashboardPanel>
        <ResearchJobForm mode="edit" job={job} />
      </DashboardPanel>
    </div>
  );
}
