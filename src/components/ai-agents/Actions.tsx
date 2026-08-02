import {
  clearAgentLogsAction,
  enqueueAgentTaskAction,
  pauseAgentAction,
  resumeAgentAction,
  startAgentAction,
  tickAgentAction,
  writeAgentMemoryAction,
} from "@/modules/ai-agents/actions";
import { AGENT_KINDS } from "@/types/ai-agents";
import { AGENT_KIND_LABELS } from "@/constants/ai-agents";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 py-2.5 text-sm text-[var(--dash-text)] outline-none focus:ring-2 focus:ring-[var(--dash-accent)]";
const labelClass = "text-xs font-semibold uppercase tracking-widest text-[var(--dash-muted)]";
const btnPrimary =
  "inline-flex min-h-[40px] items-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 text-sm font-semibold text-white";
const btnSecondary =
  "inline-flex min-h-[40px] items-center rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-4 text-sm font-medium text-[var(--dash-text)] hover:bg-[var(--dash-hover)]";

export function EnqueueTaskForm() {
  return (
    <form action={enqueueAgentTaskAction} className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor="agentKind" className={labelClass}>
          Agent
        </label>
        <select id="agentKind" name="agentKind" defaultValue="sales" className={fieldClass}>
          {AGENT_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {AGENT_KIND_LABELS[kind]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="priority" className={labelClass}>
          Priority
        </label>
        <input
          id="priority"
          name="priority"
          type="number"
          min={1}
          max={100}
          defaultValue={50}
          className={fieldClass}
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="title" className={labelClass}>
          Task Title
        </label>
        <input
          id="title"
          name="title"
          required
          placeholder="Prepare outreach plan for Colombo hotels"
          className={fieldClass}
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="inputJson" className={labelClass}>
          Input (JSON or notes)
        </label>
        <textarea
          id="inputJson"
          name="inputJson"
          rows={3}
          placeholder='{"industry":"Hospitality"}'
          className={fieldClass}
        />
      </div>
      <div>
        <button type="submit" className={btnPrimary}>
          Enqueue Task
        </button>
      </div>
    </form>
  );
}

export function TickAgentButton({ agentId, label = "Run Tick" }: { agentId?: string; label?: string }) {
  return (
    <form action={tickAgentAction}>
      {agentId ? <input type="hidden" name="agentId" value={agentId} /> : null}
      <button type="submit" className={btnSecondary}>
        {label}
      </button>
    </form>
  );
}

export function AgentControls({ agentId, status }: { agentId: string; status: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {status === "paused" ? (
        <form action={resumeAgentAction}>
          <input type="hidden" name="agentId" value={agentId} />
          <button type="submit" className="text-xs font-medium text-[var(--dash-accent)]">
            Resume
          </button>
        </form>
      ) : (
        <form action={pauseAgentAction}>
          <input type="hidden" name="agentId" value={agentId} />
          <button type="submit" className="text-xs font-medium text-[var(--dash-text-soft)]">
            Pause
          </button>
        </form>
      )}
      <form action={startAgentAction}>
        <input type="hidden" name="agentId" value={agentId} />
        <button type="submit" className="text-xs font-medium text-[var(--dash-text-soft)]">
          Reset Idle
        </button>
      </form>
      <TickAgentButton agentId={agentId} label="Tick" />
    </div>
  );
}

export function WriteMemoryForm({ agentId }: { agentId: string }) {
  return (
    <form action={writeAgentMemoryAction} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="agentId" value={agentId} />
      <div>
        <label htmlFor="scope" className={labelClass}>
          Scope
        </label>
        <select id="scope" name="scope" defaultValue="working" className={fieldClass}>
          <option value="short">Short-term</option>
          <option value="working">Working</option>
          <option value="long">Long-term</option>
          <option value="episodic">Episodic</option>
        </select>
      </div>
      <div>
        <label htmlFor="key" className={labelClass}>
          Key
        </label>
        <input id="key" name="key" required className={fieldClass} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="value" className={labelClass}>
          Value
        </label>
        <input id="value" name="value" required className={fieldClass} />
      </div>
      <div>
        <button type="submit" className={btnSecondary}>
          Write Memory
        </button>
      </div>
    </form>
  );
}

export function ClearAgentLogsButton() {
  return (
    <form action={clearAgentLogsAction}>
      <button type="submit" className={btnSecondary}>
        Clear Logs
      </button>
    </form>
  );
}
