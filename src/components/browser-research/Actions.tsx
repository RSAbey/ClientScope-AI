import {
  clearBrowserLogsAction,
  closeBrowserSessionAction,
  createBrowserSessionAction,
  dispatchResearchAction,
  navigateSessionAction,
  pauseBrowserSessionAction,
  resumeBrowserSessionAction,
  runValidationAction,
  startEngineAction,
  stopEngineAction,
  tickDispatcherAction,
} from "@/modules/browser-research/actions";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2.5 text-sm text-[var(--dash-text)] outline-none focus:ring-2 focus:ring-[var(--dash-accent)]";
const labelClass = "text-xs font-semibold uppercase tracking-widest text-[var(--dash-muted)]";
const btnSecondary =
  "inline-flex min-h-[40px] items-center rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 text-sm font-medium text-[var(--dash-text)] hover:bg-[var(--dash-hover)]";
const btnPrimary =
  "inline-flex min-h-[40px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white";

export function EngineControls({ state }: { state: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {state === "stopped" || state === "error" ? (
        <form action={startEngineAction}>
          <button type="submit" className={btnPrimary}>
            Start Engine
          </button>
        </form>
      ) : (
        <form action={stopEngineAction}>
          <button type="submit" className={btnSecondary}>
            Stop Engine
          </button>
        </form>
      )}
      <form action={tickDispatcherAction}>
        <button type="submit" className={btnSecondary}>
          Tick Dispatcher
        </button>
      </form>
    </div>
  );
}

export function CreateSessionForm() {
  return (
    <form action={createBrowserSessionAction} className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor="label" className={labelClass}>
          Session Label
        </label>
        <input id="label" name="label" placeholder="Hospitality sweep" className={fieldClass} />
      </div>
      <div>
        <label htmlFor="targetUrl" className={labelClass}>
          Target URL
        </label>
        <input
          id="targetUrl"
          name="targetUrl"
          placeholder="https://example.com"
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="jobId" className={labelClass}>
          Job ID (optional)
        </label>
        <input id="jobId" name="jobId" placeholder="job_..." className={fieldClass} />
      </div>
      <div className="flex items-end">
        <button type="submit" className={btnPrimary}>
          Create Session
        </button>
      </div>
    </form>
  );
}

export function SessionActions({
  sessionId,
  status,
}: {
  sessionId: string;
  status: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {status === "paused" ? (
        <form action={resumeBrowserSessionAction}>
          <input type="hidden" name="sessionId" value={sessionId} />
          <button type="submit" className="text-xs font-medium text-[var(--dash-accent)]">
            Resume
          </button>
        </form>
      ) : (
        !["closed", "closing", "error"].includes(status) && (
          <form action={pauseBrowserSessionAction}>
            <input type="hidden" name="sessionId" value={sessionId} />
            <button type="submit" className="text-xs font-medium text-[var(--dash-text-soft)]">
              Pause
            </button>
          </form>
        )
      )}
      {!["closed", "closing"].includes(status) && (
        <form action={closeBrowserSessionAction}>
          <input type="hidden" name="sessionId" value={sessionId} />
          <button type="submit" className="text-xs font-medium text-rose-300">
            Close
          </button>
        </form>
      )}
    </div>
  );
}

export function NavigateForm({ sessionId }: { sessionId: string }) {
  return (
    <form action={navigateSessionAction} className="flex flex-wrap gap-2">
      <input type="hidden" name="sessionId" value={sessionId} />
      <input
        name="url"
        required
        placeholder="https://..."
        className="min-w-[14rem] flex-1 rounded-lg border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2 text-xs text-[var(--dash-text)]"
      />
      <button
        type="submit"
        className="rounded-lg border border-[var(--dash-border)] px-3 py-2 text-xs font-medium text-[var(--dash-accent)]"
      >
        Navigate (stub)
      </button>
    </form>
  );
}

export function DispatchForm() {
  return (
    <form action={dispatchResearchAction} className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor="dispatchJobId" className={labelClass}>
          Job ID
        </label>
        <input
          id="dispatchJobId"
          name="jobId"
          placeholder="Auto-generated if empty"
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="dispatchUrl" className={labelClass}>
          Target URL
        </label>
        <input
          id="dispatchUrl"
          name="targetUrl"
          placeholder="https://example.com"
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="dispatchLabel" className={labelClass}>
          Label
        </label>
        <input id="dispatchLabel" name="label" className={fieldClass} />
      </div>
      <div className="flex items-end">
        <button type="submit" className={btnPrimary}>
          Dispatch Pipeline Run
        </button>
      </div>
    </form>
  );
}

export function ValidationForm() {
  return (
    <form action={runValidationAction} className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="companyName" className={labelClass}>
          Company Name
        </label>
        <input id="companyName" name="companyName" required className={fieldClass} />
      </div>
      <div>
        <label htmlFor="phone" className={labelClass}>
          Phone
        </label>
        <input id="phone" name="phone" className={fieldClass} />
      </div>
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input id="email" name="email" type="email" className={fieldClass} />
      </div>
      <div>
        <label htmlFor="website" className={labelClass}>
          Website
        </label>
        <input id="website" name="website" className={fieldClass} />
      </div>
      <div>
        <label htmlFor="rating" className={labelClass}>
          Rating
        </label>
        <input id="rating" name="rating" type="number" min={0} max={5} step={0.1} className={fieldClass} />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className={btnSecondary}>
          Run Lead Validation
        </button>
      </div>
    </form>
  );
}

export function ClearLogsButton() {
  return (
    <form action={clearBrowserLogsAction}>
      <button type="submit" className={btnSecondary}>
        Clear Logs
      </button>
    </form>
  );
}

export function TickDispatcherButton() {
  return (
    <form action={tickDispatcherAction}>
      <button type="submit" className={btnSecondary}>
        Tick Dispatcher
      </button>
    </form>
  );
}
