import type { ReactNode } from "react";
import Link from "next/link";

import { runBrowserHealthAction } from "@/modules/browser-research/health-actions";
import type { BrowserHealthCheck, BrowserHealthReport } from "@/types/browser-health";

const btnPrimary =
  "inline-flex min-h-[40px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white";

export function RunHealthDiagnosticsButton() {
  return (
    <form action={runBrowserHealthAction}>
      <button type="submit" className={btnPrimary}>
        Re-run Diagnostics
      </button>
    </form>
  );
}

export function OverallHealthBanner({ report }: { report: BrowserHealthReport }) {
  const ok = report.overallPass;
  return (
    <div
      className={`rounded-2xl border px-5 py-4 ${
        ok
          ? "border-emerald-500/40 bg-emerald-500/10"
          : "border-rose-500/40 bg-rose-500/10"
      }`}
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
        Overall Health
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <PassFailBadge status={report.overallStatus} large />
        <p className="text-sm text-[var(--dash-text)]">
          {ok
            ? "All browser checks passed. Other Research Engine modules may proceed."
            : "One or more checks failed. Do not continue to other browser modules until all checks PASS."}
        </p>
      </div>
      <p className="mt-2 text-xs text-[var(--dash-muted)]">
        Last run {new Date(report.ranAt).toLocaleString()} · Playwright{" "}
        {report.playwrightVersion || "—"}
      </p>
    </div>
  );
}

export function PassFailBadge({
  status,
  large = false,
}: {
  status: "PASS" | "FAIL" | "PENDING";
  large?: boolean;
}) {
  const styles =
    status === "PASS"
      ? "bg-emerald-500/20 text-emerald-300"
      : status === "FAIL"
        ? "bg-rose-500/20 text-rose-300"
        : "bg-slate-500/20 text-slate-300";
  return (
    <span
      className={`inline-flex items-center rounded-full font-bold tracking-wide ${styles} ${
        large ? "px-4 py-1.5 text-sm" : "px-2.5 py-1 text-[11px]"
      }`}
    >
      {status}
    </span>
  );
}

export function HealthChecksList({ checks }: { checks: BrowserHealthCheck[] }) {
  return (
    <ul className="space-y-2">
      {checks.map((check) => (
        <li
          key={check.id}
          className="flex items-start gap-3 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-3"
        >
          <PassFailBadge status={check.status} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--dash-text)]">{check.label}</p>
            <p className="mt-1 text-sm text-[var(--dash-text-soft)]">{check.message}</p>
            {check.detail ? (
              <p className="mt-1 break-all font-mono text-[11px] text-[var(--dash-muted)]">
                {check.detail}
              </p>
            ) : null}
            <p className="mt-1 text-[10px] text-[var(--dash-muted)]">{check.durationMs} ms</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Blocks other engine pages until health is PASS. */
export function BrowserHealthGate({
  healthy,
  children,
}: {
  healthy: boolean;
  children: ReactNode;
}) {
  if (healthy) return <>{children}</>;
  return (
    <div className="mx-auto max-w-3xl space-y-4 py-10">
      <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-6 py-8 text-center">
        <PassFailBadge status="FAIL" large />
        <h2 className="mt-4 text-xl font-semibold text-[var(--dash-text)]">
          Browser Health Required
        </h2>
        <p className="mt-2 text-sm text-[var(--dash-muted)]">
          Browser modules are locked until every Playwright diagnostic check passes.
        </p>
        <Link
          href="/app/engine/health"
          className="mt-6 inline-flex min-h-[40px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white"
        >
          Open Browser Health
        </Link>
      </div>
    </div>
  );
}
