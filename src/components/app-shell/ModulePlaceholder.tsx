import Link from "next/link";

import { DashboardPageHeader, DashboardPanel } from "@/components/app-shell/DashboardPanel";
import { moduleMeta } from "@/constants/dashboard-nav";

export function ModulePlaceholder({ path }: { path: string }) {
  const meta = moduleMeta[path] ?? {
    title: "Module",
    description: "Placeholder module for the ClientScope AI platform.",
    status: "Coming soon",
  };

  return (
    <div className="mx-auto max-w-5xl">
      <DashboardPageHeader
        title={meta.title}
        description={meta.description}
        actions={
          <span className="inline-flex rounded-full border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-1 text-xs font-medium text-[var(--dash-accent)]">
            {meta.status}
          </span>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardPanel className="lg:col-span-2">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Module shell
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--dash-text-soft)]">
            This is an architecture placeholder. Business logic, database wiring, and AI
            workflows will be added in later phases. Navigation, layout, theming, and
            responsive behavior are already active.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {["Workspace ready", "Auth protected", "Theme aware", "Responsive"].map(
              (item) => (
                <div
                  key={item}
                  className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-3 text-sm text-[var(--dash-text-soft)]"
                >
                  {item}
                </div>
              )
            )}
          </div>
        </DashboardPanel>

        <DashboardPanel>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Quick links
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link
                href="/app/dashboard"
                className="text-[var(--dash-accent)] hover:underline"
              >
                Back to Dashboard
              </Link>
            </li>
            <li>
              <Link href="/" className="text-[var(--dash-accent)] hover:underline">
                Public website
              </Link>
            </li>
            <li>
              <Link
                href="/app/settings"
                className="text-[var(--dash-accent)] hover:underline"
              >
                Settings
              </Link>
            </li>
          </ul>
        </DashboardPanel>
      </div>
    </div>
  );
}
