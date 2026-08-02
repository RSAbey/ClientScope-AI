import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { CreateSessionForm } from "@/components/browser-research/Actions";
import { SessionCards } from "@/components/browser-research/Panels";
import { ResearchEngine } from "@/modules/browser-research/research-engine";

export const metadata: Metadata = { title: "Browser Sessions" };
export const dynamic = "force-dynamic";

export default function BrowserSessionsPage() {
  ResearchEngine.bootstrap();
  const sessions = ResearchEngine.sessions.listSessions();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="Browser Sessions"
        description="Architecture session slots. Future Playwright adapters attach through BrowserManager.registerAdapter()."
      />
      <DashboardPanel>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
          New Session
        </h2>
        <CreateSessionForm />
      </DashboardPanel>
      <DashboardPanel className="!bg-transparent !border-0 !p-0 !shadow-none">
        <SessionCards sessions={sessions} />
      </DashboardPanel>
    </div>
  );
}
