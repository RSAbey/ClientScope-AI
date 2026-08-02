import type { Metadata } from "next";

import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import { EventStream } from "@/components/browser-research/Panels";
import { ResearchEngine } from "@/modules/browser-research/research-engine";

export const metadata: Metadata = { title: "Browser Errors" };
export const dynamic = "force-dynamic";

export default function BrowserErrorsPage() {
  ResearchEngine.bootstrap();
  const errors = ResearchEngine.events.listErrors(100);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <DashboardPageHeader
        title="Errors"
        description="Failed sessions, navigation stubs, and pipeline stage errors from the event bus."
      />
      <DashboardPanel>
        <EventStream events={errors} />
      </DashboardPanel>
    </div>
  );
}
