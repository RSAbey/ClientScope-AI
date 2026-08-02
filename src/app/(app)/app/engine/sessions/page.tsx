import type { Metadata } from "next";
import Link from "next/link";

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
        description="Playwright-backed sessions managed by Browser Manager. Use Browser Control for full navigation testing."
        actions={
          <Link
            href="/app/engine/control"
            className="inline-flex min-h-[40px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white"
          >
            Browser Control
          </Link>
        }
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
