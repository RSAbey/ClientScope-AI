import {
  BUSINESS_SIZE_LABELS,
  DEFAULT_JOB_SOURCES,
  RESEARCH_PRIORITY_LABELS,
  RESEARCH_SOURCE_LABELS,
  SRI_LANKA_PROVINCES,
} from "@/constants/lead-intelligence";
import {
  createResearchJobAction,
  updateResearchJobAction,
} from "@/modules/lead-intelligence/actions";
import {
  BUSINESS_SIZES,
  RESEARCH_PRIORITIES,
  RESEARCH_SOURCE_KEYS,
  type ResearchJob,
  type ResearchSourceKey,
} from "@/types/lead-intelligence";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2.5 text-sm text-[var(--dash-text)] outline-none ring-[var(--dash-accent)] placeholder:text-[var(--dash-muted)] focus:ring-2";
const labelClass = "text-xs font-semibold uppercase tracking-widest text-[var(--dash-muted)]";

export function ResearchJobForm({
  mode,
  job,
  defaults,
}: {
  mode: "create" | "edit";
  job?: ResearchJob;
  defaults?: {
    name?: string;
    industry?: string;
    country?: string;
    province?: string;
    district?: string;
    location?: string;
    keywords?: string[];
    minimumRating?: number;
    maximumCompanies?: number;
    priority?: string;
    businessSize?: string;
    sources?: ResearchSourceKey[];
  };
}) {
  const sources =
    defaults?.sources ??
    job?.criteria.sources ??
    DEFAULT_JOB_SOURCES;
  const action = mode === "edit" ? updateResearchJobAction : createResearchJobAction;

  return (
    <form action={action} className="space-y-6">
      {mode === "edit" && job && (
        <input type="hidden" name="jobId" value={job.id} />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="name" className={labelClass}>
            Job Name
          </label>
          <input
            id="name"
            name="name"
            required
            defaultValue={defaults?.name ?? job?.name}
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
            defaultValue={defaults?.industry ?? job?.criteria.industry}
            placeholder="Hotels, Logistics, Fintech…"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="keywords" className={labelClass}>
            Keywords
          </label>
          <input
            id="keywords"
            name="keywords"
            defaultValue={(defaults?.keywords ?? job?.criteria.keywords ?? []).join(", ")}
            placeholder="resort, boutique, 4-star"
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
            defaultValue={defaults?.country ?? job?.criteria.country ?? "Sri Lanka"}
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
            defaultValue={defaults?.province ?? job?.criteria.province ?? ""}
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
            defaultValue={defaults?.district ?? job?.criteria.district}
            placeholder="e.g. Colombo"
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
            defaultValue={defaults?.location ?? job?.criteria.location}
            placeholder="City or area"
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
            defaultValue={defaults?.minimumRating ?? job?.criteria.minimumRating ?? 0}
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
            defaultValue={
              defaults?.maximumCompanies ?? job?.criteria.maximumCompanies ?? 50
            }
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
            defaultValue={defaults?.priority ?? job?.priority ?? "medium"}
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
            defaultValue={
              defaults?.businessSize ?? job?.criteria.businessSize ?? "any"
            }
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
                defaultChecked={sources.includes(key)}
                className="h-4 w-4 rounded border-[var(--dash-border)] accent-[var(--dash-accent)]"
              />
              {RESEARCH_SOURCE_LABELS[key]}
            </label>
          ))}
        </div>
      </fieldset>

      {mode === "create" && (
        <label className="flex items-center gap-3 text-sm text-[var(--dash-text-soft)]">
          <input
            type="checkbox"
            name="saveSearch"
            className="h-4 w-4 rounded border-[var(--dash-border)] accent-[var(--dash-accent)]"
          />
          Save this search for reuse
        </label>
      )}

      <button
        type="submit"
        className="inline-flex min-h-[44px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20"
      >
        {mode === "edit" ? "Save Changes" : "Create & Enqueue Job"}
      </button>
    </form>
  );
}
