import type { Metadata } from "next";
import Link from "next/link";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { SessionCards } from "@/components/browser-research/Panels";
import { ResearchEngine } from "@/modules/browser-research/research-engine";

export const metadata: Metadata = { title: "Running Sessions" };
export const dynamic = "force-dynamic";

export default function RunningSessionsPage() {
  ResearchEngine.bootstrap();
  const running = ResearchEngine.sessions.listRunning();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Running Sessions"
        description="Sessions currently launching, running, navigating, or paused."
        actions={
          <Link
            href="/app/engine/sessions"
            className="inline-flex min-h-[40px] items-center rounded-xl border border-[var(--dash-border)] px-4 text-sm text-[var(--dash-text-soft)]"
          >
            All Sessions
          </Link>
        }
      />
      <DashboardPanel className="!bg-transparent !border-0 !p-0 !shadow-none">
        <SessionCards sessions={running} />
      </DashboardPanel>
    </div>
  );
}
