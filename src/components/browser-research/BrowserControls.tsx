import {
  captureHtmlSessionAction,
  closeBrowserAction,
  closeBrowserSessionAction,
  goBackSessionAction,
  goForwardSessionAction,
  launchBrowserControlAction,
  openUrlAction,
  refreshSessionMetaAction,
  reloadSessionAction,
  screenshotSessionAction,
} from "@/modules/browser-research/actions";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2.5 text-sm text-[var(--dash-text)] outline-none focus:ring-2 focus:ring-[var(--dash-accent)]";
const labelClass = "text-xs font-semibold uppercase tracking-widest text-[var(--dash-muted)]";
const btnPrimary =
  "inline-flex min-h-[40px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white";
const btnSecondary =
  "inline-flex min-h-[36px] items-center rounded-lg border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 text-xs font-medium text-[var(--dash-text)] hover:bg-[var(--dash-hover)]";

export function LaunchBrowserForm() {
  return (
    <form action={launchBrowserControlAction} className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="url" className={labelClass}>
          Test any URL
        </label>
        <input
          id="url"
          name="url"
          required
          defaultValue="https://example.com"
          placeholder="https://..."
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="label" className={labelClass}>
          Session Label
        </label>
        <input id="label" name="label" defaultValue="Browser Control" className={fieldClass} />
      </div>
      <div className="flex items-end">
        <button type="submit" className={btnPrimary}>
          Launch Browser & Open URL
        </button>
      </div>
    </form>
  );
}

export function BrowserSessionControls({ sessionId }: { sessionId: string }) {
  return (
    <div className="space-y-3">
      <form action={openUrlAction} className="flex flex-wrap gap-2">
        <input type="hidden" name="sessionId" value={sessionId} />
        <input
          name="url"
          required
          placeholder="https://..."
          className="min-w-[16rem] flex-1 rounded-lg border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2 text-sm text-[var(--dash-text)]"
        />
        <button type="submit" className={btnPrimary}>
          Open URL
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        <form action={reloadSessionAction}>
          <input type="hidden" name="sessionId" value={sessionId} />
          <button type="submit" className={btnSecondary}>
            Reload
          </button>
        </form>
        <form action={goBackSessionAction}>
          <input type="hidden" name="sessionId" value={sessionId} />
          <button type="submit" className={btnSecondary}>
            Back
          </button>
        </form>
        <form action={goForwardSessionAction}>
          <input type="hidden" name="sessionId" value={sessionId} />
          <button type="submit" className={btnSecondary}>
            Forward
          </button>
        </form>
        <form action={screenshotSessionAction}>
          <input type="hidden" name="sessionId" value={sessionId} />
          <button type="submit" className={btnSecondary}>
            Screenshot
          </button>
        </form>
        <form action={captureHtmlSessionAction}>
          <input type="hidden" name="sessionId" value={sessionId} />
          <button type="submit" className={btnSecondary}>
            Get HTML
          </button>
        </form>
        <form action={refreshSessionMetaAction}>
          <input type="hidden" name="sessionId" value={sessionId} />
          <button type="submit" className={btnSecondary}>
            Refresh Meta
          </button>
        </form>
        <form action={closeBrowserSessionAction}>
          <input type="hidden" name="sessionId" value={sessionId} />
          <button type="submit" className="inline-flex min-h-[36px] items-center rounded-lg border border-rose-500/30 px-3 text-xs font-medium text-rose-300">
            Destroy Session
          </button>
        </form>
      </div>
    </div>
  );
}

export function CloseBrowserButton() {
  return (
    <form action={closeBrowserAction}>
      <button
        type="submit"
        className="inline-flex min-h-[40px] items-center rounded-xl border border-rose-500/40 px-4 text-sm font-medium text-rose-200 hover:bg-rose-500/10"
      >
        Close Browser
      </button>
    </form>
  );
}
