import Link from "next/link";

import { DashboardIcon } from "@/components/app-shell/DashboardIcon";
import {
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/app-shell/DashboardPanel";
import type { AuthUserSession } from "@/types/auth";
import { ROLE_LABELS } from "@/types/auth";

const SUMMARY_CARDS = [
  {
    label: "Lead Summary",
    value: "—",
    hint: "Pipeline placeholder",
    icon: "crm" as const,
  },
  {
    label: "Proposal Status",
    value: "—",
    hint: "Draft / sent / won",
    icon: "proposals" as const,
  },
  {
    label: "Revenue Summary",
    value: "—",
    hint: "LKR overview",
    icon: "analytics" as const,
  },
  {
    label: "Active Projects",
    value: "—",
    hint: "Delivery placeholder",
    icon: "projects" as const,
  },
];

const RECENT_ACTIVITIES = [
  { title: "Signed in to ClientScope AI", meta: "Authentication · Just now" },
  { title: "Dashboard foundation loaded", meta: "Platform · Today" },
  { title: "Module placeholders registered", meta: "Architecture · Today" },
  { title: "Theme system available", meta: "UI · Today" },
];

const UPCOMING_MEETINGS = [
  { title: "No meetings scheduled", meta: "Connect CRM Meetings module later" },
  { title: "Demo placeholder slot", meta: "Architecture only — no calendar sync" },
];

const PROPOSAL_STATUSES = [
  { label: "Draft", count: "—" },
  { label: "Sent", count: "—" },
  { label: "Won", count: "—" },
  { label: "Lost", count: "—" },
];

export function DashboardHome({ session }: { session: AuthUserSession }) {
  const firstName =
    session.profile?.full_name?.split(" ")[0] ??
    session.email.split("@")[0] ??
    "there";
  const role = session.profile?.role ?? "intern";

  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-8">
      <DashboardPageHeader
        title={`Welcome back, ${firstName}`}
        description={`You are signed in as ${ROLE_LABELS[role]}. This dashboard is the operating shell for 360 Technologies — modules below are ready for future business logic.`}
        actions={
          <Link
            href="/app/research"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white shadow-lg shadow-violet-500/20"
          >
            Open Research Center
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {SUMMARY_CARDS.map((card) => (
          <DashboardPanel key={card.label} className="!p-4 sm:!p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-[var(--dash-muted)]">
                  {card.label}
                </p>
                <p className="mt-3 text-3xl font-bold text-[var(--dash-text)]">{card.value}</p>
                <p className="mt-1 text-xs text-[var(--dash-muted)]">{card.hint}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--dash-active)] text-[var(--dash-accent)]">
                <DashboardIcon name={card.icon} />
              </div>
            </div>
          </DashboardPanel>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardPanel className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              Recent Activities
            </h2>
            <span className="text-xs text-[var(--dash-muted)]">Placeholder feed</span>
          </div>
          <ul className="space-y-3">
            {RECENT_ACTIVITIES.map((item) => (
              <li
                key={item.title}
                className="flex items-start gap-3 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-3"
              >
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400" />
                <div>
                  <p className="text-sm font-medium text-[var(--dash-text)]">{item.title}</p>
                  <p className="text-xs text-[var(--dash-muted)]">{item.meta}</p>
                </div>
              </li>
            ))}
          </ul>
        </DashboardPanel>

        <DashboardPanel>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
              Upcoming Meetings
            </h2>
            <Link
              href="/app/crm/meetings"
              className="text-xs font-medium text-[var(--dash-accent)] hover:underline"
            >
              View all
            </Link>
          </div>
          <ul className="space-y-3">
            {UPCOMING_MEETINGS.map((item) => (
              <li
                key={item.title}
                className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-3"
              >
                <p className="text-sm font-medium text-[var(--dash-text)]">{item.title}</p>
                <p className="mt-1 text-xs text-[var(--dash-muted)]">{item.meta}</p>
              </li>
            ))}
          </ul>
        </DashboardPanel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Proposal Status
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {PROPOSAL_STATUSES.map((status) => (
              <div
                key={status.label}
                className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-4 text-center"
              >
                <p className="text-2xl font-bold text-[var(--dash-text)]">{status.count}</p>
                <p className="mt-1 text-xs text-[var(--dash-muted)]">{status.label}</p>
              </div>
            ))}
          </div>
        </DashboardPanel>

        <DashboardPanel>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            Revenue & Lead Summary
          </h2>
          <div className="space-y-3">
            <div className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-4">
              <p className="text-xs text-[var(--dash-muted)]">Estimated pipeline value</p>
              <p className="mt-2 text-2xl font-bold text-[var(--dash-text)]">LKR —</p>
            </div>
            <div className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 py-4">
              <p className="text-xs text-[var(--dash-muted)]">Open leads</p>
              <p className="mt-2 text-2xl font-bold text-[var(--dash-text)]">—</p>
            </div>
          </div>
        </DashboardPanel>
      </div>
    </div>
  );
}
