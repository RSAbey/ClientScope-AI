import Link from "next/link";

export function ResearchEmptyState({
  title,
  description,
  actionHref,
  actionLabel,
}: {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-6 py-12 text-center">
      <p className="text-sm font-semibold text-[var(--dash-text)]">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--dash-muted)]">{description}</p>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="mt-5 inline-flex min-h-[40px] items-center rounded-xl bg-[var(--dash-active)] px-4 text-sm font-medium text-[var(--dash-accent)]"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
