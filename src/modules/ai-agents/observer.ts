import { AgentEventBus } from "@/modules/ai-agents/events";
import { getAgentStore } from "@/modules/ai-agents/store";
import type {
  AgentInstance,
  AgentObservation,
  AgentTask,
} from "@/types/ai-agents";

/** Records observations after execution stubs. */
export class AgentObserver {
  static list(agentId?: string): AgentObservation[] {
    const items = getAgentStore().observations;
    return (agentId ? items.filter((o) => o.agentId === agentId) : items).sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
    );
  }

  static observe(input: {
    agent: AgentInstance;
    task: AgentTask;
    stepId?: string | null;
    summary: string;
    data?: Record<string, unknown> | null;
    success?: boolean;
  }): AgentObservation {
    const store = getAgentStore();
    const observation: AgentObservation = {
      id: store.createId("obs"),
      agentId: input.agent.id,
      taskId: input.task.id,
      stepId: input.stepId ?? null,
      summary: input.summary,
      data: input.data ?? null,
      success: input.success ?? true,
      createdAt: store.stamp(),
    };
    store.observations.unshift(observation);

    AgentEventBus.emit({
      type: "observation.recorded",
      message: input.summary,
      agentId: input.agent.id,
      taskId: input.task.id,
      payload: { observationId: observation.id, success: observation.success },
    });

    AgentEventBus.emit({
      type: "task.observing",
      message: `Observation recorded for: ${input.task.title}`,
      agentId: input.agent.id,
      taskId: input.task.id,
    });

    return observation;
  }
}
