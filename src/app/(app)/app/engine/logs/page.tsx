import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { ClearLogsButton } from "@/components/browser-research/Actions";
import { EventStream } from "@/components/browser-research/Panels";
import { ResearchEngine } from "@/modules/browser-research/research-engine";

export const metadata: Metadata = { title: "Browser Logs" };
export const dynamic = "force-dynamic";

export default function BrowserLogsPage() {
  ResearchEngine.bootstrap();
  const events = ResearchEngine.events.list(200);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <DashboardPageHeader
        title="Logs"
        description="Research Engine event bus — sessions, navigation stubs, pipeline stages, and dispatcher activity."
        actions={<ClearLogsButton />}
      />
      <DashboardPanel>
        <EventStream events={events} />
      </DashboardPanel>
    </div>
  );
}
