import { AgentEventBus } from "@/modules/ai-agents/events";
import { getAgentStore } from "@/modules/ai-agents/store";
import type {
  AgentKind,
  AgentTask,
  AgentTaskStatus,
  EnqueueAgentTaskInput,
} from "@/types/ai-agents";

/** Agent work queue — future workers claim tasks here. */
export class AgentQueue {
  static list(): AgentTask[] {
    return [...getAgentStore().tasks].sort((a, b) => {
      if (a.priority !== b.priority) return b.priority - a.priority;
      return +new Date(a.createdAt) - +new Date(b.createdAt);
    });
  }

  static listQueued(): AgentTask[] {
    return AgentQueue.list().filter((t) => t.status === "queued");
  }

  static listRunning(): AgentTask[] {
    return AgentQueue.list().filter((t) =>
      ["claimed", "planning", "executing", "observing"].includes(t.status)
    );
  }

  static listCompleted(): AgentTask[] {
    return AgentQueue.list().filter((t) => t.status === "completed");
  }

  static getById(id: string): AgentTask | null {
    return getAgentStore().tasks.find((t) => t.id === id) ?? null;
  }

  static enqueue(
    input: EnqueueAgentTaskInput & { agentId: string; agentKind: AgentKind }
  ): AgentTask {
    const store = getAgentStore();
    const stamp = store.stamp();
    const task: AgentTask = {
      id: store.createId("atask"),
      agentId: input.agentId,
      agentKind: input.agentKind,
      title: input.title.trim(),
      input: input.input ?? {},
      status: "queued",
      priority: input.priority ?? 50,
      planId: null,
      result: null,
      errorMessage: null,
      attempts: 0,
      maxAttempts: 3,
      createdAt: stamp,
      updatedAt: stamp,
      claimedAt: null,
      completedAt: null,
      durationMs: null,
    };
    store.tasks.unshift(task);
    store.framework.queuedTasks = AgentQueue.listQueued().length;
    store.framework.updatedAt = stamp;

    AgentEventBus.emit({
      type: "task.enqueued",
      message: `Task queued: ${task.title}`,
      agentId: task.agentId,
      taskId: task.id,
      payload: { priority: task.priority, agentKind: task.agentKind },
    });

    return task;
  }

  static claimNext(agentId?: string): AgentTask | null {
    const next = AgentQueue.listQueued().find(
      (t) => !agentId || t.agentId === agentId
    );
    if (!next) return null;
    return AgentQueue.updateStatus(next.id, "claimed", {
      attempts: next.attempts + 1,
      claimedAt: getAgentStore().stamp(),
    });
  }

  static updateStatus(
    id: string,
    status: AgentTaskStatus,
    patch: Partial<AgentTask> = {}
  ): AgentTask | null {
    const store = getAgentStore();
    const task = store.tasks.find((t) => t.id === id);
    if (!task) return null;
    task.status = status;
    Object.assign(task, patch);
    task.updatedAt = store.stamp();
    if (status === "completed" || status === "failed" || status === "cancelled") {
      task.completedAt = store.stamp();
      if (task.claimedAt) {
        task.durationMs = Math.max(
          0,
          +new Date(task.completedAt) - +new Date(task.claimedAt)
        );
      }
    }
    store.framework.queuedTasks = AgentQueue.listQueued().length;
    store.framework.updatedAt = store.stamp();
    return task;
  }
}
