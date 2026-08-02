import {
  extractFromHtmlAction,
  extractFromUrlAction,
} from "@/modules/lead-extraction/actions";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2.5 text-sm text-[var(--dash-text)] outline-none focus:ring-2 focus:ring-[var(--dash-accent)]";
const labelClass = "text-xs font-semibold uppercase tracking-widest text-[var(--dash-muted)]";
const btnPrimary =
  "inline-flex min-h-[40px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white";

const SAMPLE_HTML = `<!DOCTYPE html>
<html>
<head>
  <title>Acme Hospitality Group | Hotels</title>
  <meta name="description" content="Acme Hospitality operates boutique hotels across Asia. Contact us for partnerships." />
  <meta property="og:site_name" content="Acme Hospitality Group" />
  <script type="application/ld+json">
  {
    "@context":"https://schema.org",
    "@type":"Hotel",
    "name":"Acme Hospitality Group",
    "telephone":"+94 11 234 5678",
    "email":"info@acmehospitality.example",
    "url":"https://acmehospitality.example",
    "address":{"@type":"PostalAddress","streetAddress":"12 Galle Road","addressLocality":"Colombo","addressCountry":"LK"},
    "aggregateRating":{"@type":"AggregateRating","ratingValue":"4.6","reviewCount":"128"},
    "industry":"Hospitality"
  }
  </script>
</head>
<body>
  <h1>Acme Hospitality Group</h1>
  <p>Email <a href="mailto:sales@acmehospitality.example">sales@acmehospitality.example</a></p>
  <p>Call <a href="tel:+94112345678">+94 11 234 5678</a></p>
  <a href="https://www.linkedin.com/company/acme-hospitality">LinkedIn</a>
  <a href="https://www.facebook.com/acmehospitality">Facebook</a>
</body>
</html>`;

export function ExtractFromUrlForm() {
  return (
    <form action={extractFromUrlAction} className="grid gap-3 sm:grid-cols-[1fr_auto]">
      <div>
        <label htmlFor="targetUrl" className={labelClass}>
          Any Website URL
        </label>
        <input
          id="targetUrl"
          name="targetUrl"
          type="url"
          required
          defaultValue="https://example.com"
          placeholder="https://example.com"
          className={fieldClass}
        />
      </div>
      <div className="flex items-end">
        <button type="submit" className={btnPrimary}>
          Fetch & Extract
        </button>
      </div>
      <p className="sm:col-span-2 text-xs text-[var(--dash-muted)]">
        Opens via BrowserManager, reads HTML, runs universal DOM extractors. Works on any site — no
        Maps hardcoding.
      </p>
    </form>
  );
}

export function ExtractFromHtmlForm() {
  return (
    <form action={extractFromHtmlAction} className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pageUrl" className={labelClass}>
            Page URL
          </label>
          <input
            id="pageUrl"
            name="pageUrl"
            type="url"
            defaultValue="https://acmehospitality.example/"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="pageTitle" className={labelClass}>
            Page Title
          </label>
          <input
            id="pageTitle"
            name="pageTitle"
            defaultValue="Acme Hospitality Group | Hotels"
            className={fieldClass}
          />
        </div>
      </div>
      <div>
        <label htmlFor="html" className={labelClass}>
          HTML
        </label>
        <textarea
          id="html"
          name="html"
          required
          rows={10}
          defaultValue={SAMPLE_HTML}
          className={`${fieldClass} font-mono text-xs`}
        />
      </div>
      <div>
        <button type="submit" className={btnPrimary}>
          Extract From HTML
        </button>
      </div>
    </form>
  );
}
