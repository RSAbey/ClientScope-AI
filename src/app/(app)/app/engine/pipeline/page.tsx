import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import {
  DispatchForm,
  TickDispatcherButton,
  ValidationForm,
} from "@/components/browser-research/Actions";
import {
  PipelineRunCards,
  QueueList,
  ValidationCards,
} from "@/components/browser-research/Panels";
import { ResearchEngine } from "@/modules/browser-research/research-engine";

export const metadata: Metadata = { title: "Research Pipeline" };
export const dynamic = "force-dynamic";

export default function PipelinePage() {
  ResearchEngine.bootstrap();
  const runs = ResearchEngine.pipeline.list();
  const queue = ResearchEngine.queue.list();
  const validations = ResearchEngine.validation.list();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Pipeline"
        description="Research Pipeline and Lead Validation Pipeline — staged architecture with stub extract/persist steps."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Dispatch Research
          </h2>
          <DispatchForm />
        </DashboardPanel>
        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Lead Validation
          </h2>
          <ValidationForm />
        </DashboardPanel>
      </div>

      <DashboardPanel>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Browser Queue
          </h2>
          <TickDispatcherButton />
        </div>
        <QueueList items={queue} />
      </DashboardPanel>

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Research Pipeline Runs
        </h2>
        <PipelineRunCards runs={runs} />
      </DashboardPanel>

      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          Validation Runs
        </h2>
        <ValidationCards runs={validations} />
      </DashboardPanel>
    </div>
  );
}
