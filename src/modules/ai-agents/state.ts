import { AgentEventBus } from "@/modules/ai-agents/events";
import { AgentQueue } from "@/modules/ai-agents/queue";
import { getAgentStore } from "@/modules/ai-agents/store";
import type { AgentFrameworkState } from "@/types/ai-agents";

/** Authoritative framework state machine. */
export class AgentState {
  static get(): AgentFrameworkState {
    const store = getAgentStore();
    store.framework.registeredAgents = store.agents.length;
    store.framework.runningAgents = store.agents.filter((a) =>
      ["planning", "running", "observing", "configuring"].includes(a.status)
    ).length;
    store.framework.queuedTasks = AgentQueue.listQueued().length;
    return { ...store.framework };
  }

  static setStatus(
    status: AgentFrameworkState["status"],
    lastError: string | null = null
  ): AgentFrameworkState {
    const store = getAgentStore();
    store.framework.status = status;
    store.framework.lastError = lastError;
    store.framework.updatedAt = store.stamp();
    AgentEventBus.emit({
      type: "log.info",
      message: `Agent framework state → ${status}`,
      level: status === "error" ? "error" : "info",
      payload: { status, lastError },
    });
    return AgentState.get();
  }

  static ready(): AgentFrameworkState {
    return AgentState.setStatus("ready");
  }

  static stop(): AgentFrameworkState {
    return AgentState.setStatus("stopped");
  }
}
