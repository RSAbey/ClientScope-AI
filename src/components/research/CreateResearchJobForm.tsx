import {
  BUSINESS_SIZE_LABELS,
  RESEARCH_PRIORITY_LABELS,
  RESEARCH_SOURCE_LABELS,
  SRI_LANKA_PROVINCES,
} from "@/constants/research";
import { createResearchJobAction } from "@/modules/research/actions";
import {
  BUSINESS_SIZES,
  RESEARCH_PRIORITIES,
  RESEARCH_SOURCE_KEYS,
  type ResearchSettings,
  type ResearchSourceKey,
} from "@/types/research";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2.5 text-sm text-[var(--dash-text)] outline-none ring-[var(--dash-accent)] placeholder:text-[var(--dash-muted)] focus:ring-2";

const labelClass = "text-xs font-semibold uppercase tracking-widest text-[var(--dash-muted)]";

export function CreateResearchJobForm({
  settings,
  defaults,
}: {
  settings: ResearchSettings;
  defaults?: {
    name?: string;
    industry?: string;
    location?: string;
    country?: string;
    province?: string;
    district?: string;
    minimumRating?: number;
    maximumCompanies?: number;
    priority?: string;
    businessSize?: string;
    sources?: ResearchSourceKey[];
  };
}) {
  const selectedSources = defaults?.sources ?? settings.defaultSources;

  return (
    <form action={createResearchJobAction} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="name" className={labelClass}>
            Job Name
          </label>
          <input
            id="name"
            name="name"
            required
            defaultValue={defaults?.name}
            placeholder="e.g. Colombo Hotel Groups Q3"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="industry" className={labelClass}>
            Industry
          </label>
          <input
            id="industry"
            name="industry"
            required
            defaultValue={defaults?.industry}
            placeholder="Hotels, Logistics, Fintech…"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="location" className={labelClass}>
            Location
          </label>
          <input
            id="location"
            name="location"
            defaultValue={defaults?.location}
            placeholder="City or area"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="country" className={labelClass}>
            Country
          </label>
          <input
            id="country"
            name="country"
            defaultValue={defaults?.country ?? "Sri Lanka"}
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="province" className={labelClass}>
            Province
          </label>
          <select
            id="province"
            name="province"
            defaultValue={defaults?.province ?? ""}
            className={fieldClass}
          >
            <option value="">Select province</option>
            {SRI_LANKA_PROVINCES.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="district" className={labelClass}>
            District
          </label>
          <input
            id="district"
            name="district"
            defaultValue={defaults?.district}
            placeholder="e.g. Colombo"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="minimumRating" className={labelClass}>
            Minimum Rating
          </label>
          <input
            id="minimumRating"
            name="minimumRating"
            type="number"
            min={0}
            max={5}
            step={0.1}
            defaultValue={defaults?.minimumRating ?? 0}
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="maximumCompanies" className={labelClass}>
            Maximum Companies
          </label>
          <input
            id="maximumCompanies"
            name="maximumCompanies"
            type="number"
            min={1}
            max={500}
            defaultValue={defaults?.maximumCompanies ?? settings.defaultMaxCompanies}
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="priority" className={labelClass}>
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            defaultValue={defaults?.priority ?? settings.defaultPriority}
            className={fieldClass}
          >
            {RESEARCH_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {RESEARCH_PRIORITY_LABELS[priority]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="businessSize" className={labelClass}>
            Target Business Size
          </label>
          <select
            id="businessSize"
            name="businessSize"
            defaultValue={defaults?.businessSize ?? "any"}
            className={fieldClass}
          >
            {BUSINESS_SIZES.map((size) => (
              <option key={size} value={size}>
                {BUSINESS_SIZE_LABELS[size]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset>
        <legend className={labelClass}>Research Sources</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {RESEARCH_SOURCE_KEYS.map((key) => (
            <label
              key={key}
              className="flex items-center gap-3 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-3 text-sm text-[var(--dash-text-soft)]"
            >
              <input
                type="checkbox"
                name="sources"
                value={key}
                defaultChecked={selectedSources.includes(key)}
                className="h-4 w-4 rounded border-[var(--dash-border)] accent-[var(--dash-accent)]"
              />
              {RESEARCH_SOURCE_LABELS[key]}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex items-center gap-3 text-sm text-[var(--dash-text-soft)]">
        <input
          type="checkbox"
          name="saveSearch"
          className="h-4 w-4 rounded border-[var(--dash-border)] accent-[var(--dash-accent)]"
        />
        Save this search for reuse
      </label>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20"
        >
          Create & Enqueue Job
        </button>
        <p className="self-center text-xs text-[var(--dash-muted)]">
          Job enters Waiting → Running → Completed. No scraping in this phase.
        </p>
      </div>
    </form>
  );
}
