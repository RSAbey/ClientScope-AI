import type {
  ExtractionValidationResult,
  FieldConfidence,
  LeadExtractionResult,
  LeadExtractionRun,
} from "@/types/lead-extraction";

export function ExtractionPreview({ run }: { run: LeadExtractionRun | null }) {
  if (!run) {
    return (
      <p className="text-sm text-[var(--dash-muted)]">
        No extraction yet. Paste HTML or fetch any public URL.
      </p>
    );
  }

  const r = run.result;
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card label="Company" value={r?.companyName || "—"} sub={run.input.pageUrl || "—"} />
      <Card
        label="Lead Score"
        value={r ? String(r.leadScore) : "—"}
        sub={run.status}
      />
      <Card
        label="Confidence"
        value={r ? `${r.confidence}%` : "—"}
        sub={`HTML ${run.input.htmlLength} chars · ${run.input.sourceMode}`}
      />
      <Card
        label="Validation"
        value={
          run.validation
            ? `${run.validation.passed ? "Passed" : "Warnings"} · ${run.validation.score}`
            : "—"
        }
        sub={run.errorMessage || `${run.duplicates.length} duplicate hits`}
      />
    </div>
  );
}

function Card({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] p-4">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
        {label}
      </p>
      <p className="mt-2 truncate text-sm font-semibold text-[var(--dash-text)]">{value}</p>
      <p className="mt-1 truncate text-xs text-[var(--dash-muted)]">{sub}</p>
    </div>
  );
}

export function ExtractedFieldsPanel({ result }: { result: LeadExtractionResult | null }) {
  if (!result) {
    return <p className="text-sm text-[var(--dash-muted)]">No extracted fields yet.</p>;
  }

  const rows: { label: string; value: string }[] = [
    { label: "Company Name", value: result.companyName || "—" },
    { label: "Industry", value: result.industry || "—" },
    { label: "Phone", value: result.phone || "—" },
    { label: "Email", value: result.email || "—" },
    { label: "Website", value: result.website || "—" },
    { label: "Address", value: result.address || "—" },
    { label: "Location", value: result.location || "—" },
    { label: "Country", value: result.country || "—" },
    { label: "Rating", value: result.rating != null ? String(result.rating) : "—" },
    { label: "Contact", value: result.contactName || "—" },
    {
      label: "Social Links",
      value: result.socialLinks.length
        ? result.socialLinks.map((s) => `${s.network}: ${s.url}`).join(" · ")
        : "—",
    },
    { label: "Business Description", value: result.businessDescription || "—" },
    {
      label: "Recommended Services",
      value: result.recommendedServices.join(", ") || "—",
    },
    { label: "Lead Score", value: String(result.leadScore) },
    { label: "Confidence", value: `${result.confidence}%` },
  ];

  return (
    <dl className="space-y-2">
      {rows.map((row) => (
        <div
          key={row.label}
          className="grid gap-1 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2 sm:grid-cols-[10rem_1fr]"
        >
          <dt className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
            {row.label}
          </dt>
          <dd className="break-words text-sm text-[var(--dash-text-soft)]">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ConfidencePanel({ fields }: { fields: FieldConfidence[] }) {
  if (!fields.length) {
    return <p className="text-sm text-[var(--dash-muted)]">No field confidences yet.</p>;
  }
  return (
    <ul className="space-y-2">
      {fields.map((f) => (
        <li
          key={f.field}
          className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-[var(--dash-text)]">{f.field}</p>
            <p className="text-xs font-semibold text-[var(--dash-accent)]">
              {Math.round(f.confidence * 100)}%
            </p>
          </div>
          <p className="mt-1 text-xs text-[var(--dash-muted)]">
            source: {f.source} ·{" "}
            {f.value == null
              ? "empty"
              : Array.isArray(f.value)
                ? `${f.value.length} items`
                : String(f.value).slice(0, 80)}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500"
              style={{ width: `${Math.round(f.confidence * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ValidationPanel({
  validation,
}: {
  validation: ExtractionValidationResult | null;
}) {
  if (!validation) {
    return <p className="text-sm text-[var(--dash-muted)]">No validation yet.</p>;
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-[var(--dash-text)]">
        Score <span className="font-semibold">{validation.score}</span> ·{" "}
        {validation.passed ? "All checks passed" : "Some checks failed"}
      </p>
      <ul className="space-y-2">
        {validation.checks.map((c) => (
          <li
            key={c.name}
            className="flex items-start gap-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2 text-sm"
          >
            <span className={c.passed ? "text-emerald-300" : "text-rose-300"}>
              {c.passed ? "✓" : "✗"}
            </span>
            <div>
              <p className="font-medium text-[var(--dash-text)]">{c.name}</p>
              <p className="text-xs text-[var(--dash-muted)]">{c.message}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function JsonPreviewPanel({ json }: { json: Record<string, unknown> | null }) {
  if (!json) {
    return <p className="text-sm text-[var(--dash-muted)]">No JSON preview yet.</p>;
  }
  return (
    <pre className="max-h-[32rem] overflow-auto rounded-xl border border-[var(--dash-border)] bg-black/20 p-3 font-mono text-[11px] text-[var(--dash-text-soft)]">
      {JSON.stringify(json, null, 2)}
    </pre>
  );
}
