import {
  formatLkr,
  recommendationCardClass,
} from "@/components/lead-intelligence/Badges";
import { EmptyState } from "@/components/lead-intelligence/EmptyState";
import { RECOMMENDATION_PRIORITY_LABELS } from "@/constants/lead-intelligence";
import { deleteRecommendationAction } from "@/modules/lead-intelligence/actions";
import type { AiRecommendation } from "@/types/lead-intelligence";

export function RecommendationCard({ item }: { item: AiRecommendation }) {
  return (
    <article
      className={`rounded-2xl border p-5 shadow-[0_8px_32px_rgba(0,0,0,0.1)] ${recommendationCardClass(item.priority)}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--dash-muted)]">
            {RECOMMENDATION_PRIORITY_LABELS[item.priority]}
          </p>
          <h3 className="mt-1 text-lg font-semibold text-[var(--dash-text)]">
            {item.companyName}
          </h3>
          {item.industry && (
            <p className="mt-1 text-xs text-[var(--dash-muted)]">{item.industry}</p>
          )}
        </div>
        <div className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2 text-center">
          <p className="text-[10px] uppercase tracking-widest text-[var(--dash-muted)]">
            Confidence
          </p>
          <p className="text-lg font-bold text-[var(--dash-text)]">
            {item.confidenceScore}%
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <div className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-3">
          <p className="text-[10px] uppercase tracking-widest text-[var(--dash-muted)]">
            Recommended Solution
          </p>
          <p className="mt-1 text-sm font-medium text-[var(--dash-text)]">
            {item.recommendedSolution}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-3">
          <p className="text-[10px] uppercase tracking-widest text-[var(--dash-muted)]">
            Estimated Project Budget
          </p>
          <p className="mt-1 text-sm font-semibold text-[var(--dash-text)]">
            {formatLkr(item.estimatedBudgetLkr)}
          </p>
        </div>
      </div>

      {item.rationale && (
        <p className="mt-3 text-sm leading-relaxed text-[var(--dash-text-soft)]">
          {item.rationale}
        </p>
      )}

      <form action={deleteRecommendationAction} className="mt-4">
        <input type="hidden" name="id" value={item.id} />
        <button
          type="submit"
          className="text-xs text-[var(--dash-muted)] hover:text-rose-300"
        >
          Remove placeholder
        </button>
      </form>
    </article>
  );
}

export function RecommendationGrid({ items }: { items: AiRecommendation[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No AI recommendations yet"
        description="Recommendations will appear here after lead scoring. Seed placeholders demonstrate the architecture."
      />
    );
  }

  const high = items.filter((i) => i.priority === "high");
  const medium = items.filter((i) => i.priority === "medium");
  const low = items.filter((i) => i.priority === "low");

  return (
    <div className="space-y-8">
      {[
        { label: "High Priority", list: high },
        { label: "Medium Priority", list: medium },
        { label: "Low Priority", list: low },
      ].map(
        (group) =>
          group.list.length > 0 && (
            <section key={group.label}>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                {group.label}
              </h2>
              <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                {group.list.map((item) => (
                  <RecommendationCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          )
      )}
    </div>
  );
}
