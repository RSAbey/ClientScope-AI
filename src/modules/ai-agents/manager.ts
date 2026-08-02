import { BUILTIN_AGENT_DEFINITIONS } from "@/modules/ai-agents/agents/definitions";
import {
  getBrowserCapabilityPort,
  useBrowserManagerInterface,
} from "@/modules/ai-agents/browser-bridge";
import { AgentEventBus } from "@/modules/ai-agents/events";
import { AgentExecutor } from "@/modules/ai-agents/executor";
import { AgentMemory } from "@/modules/ai-agents/memory";
import { AgentObserver } from "@/modules/ai-agents/observer";
import { AgentQueue } from "@/modules/ai-agents/queue";
import { AgentRegistry } from "@/modules/ai-agents/registry";
import { AgentState } from "@/modules/ai-agents/state";
import { getAgentStore } from "@/modules/ai-agents/store";
import type {
  AgentInstance,
  AgentKind,
  AgentSettings,
  AgentTask,
  EnqueueAgentTaskInput,
} from "@/types/ai-agents";

/**
 * Agent Manager — lifecycle, enqueue, and architecture run loop.
 */
export class AgentManager {
  static bootstrap(): void {
    const store = getAgentStore();
    if (store.bootstrapped) return;

    for (const definition of BUILTIN_AGENT_DEFINITIONS) {
      AgentRegistry.register(definition);
      AgentRegistry.createInstance(definition.kind);
    }

    useBrowserManagerInterface();
    AgentState.ready();
    store.bootstrapped = true;

    AgentEventBus.emit({
      type: "log.info",
      message:
        "AI Agent Framework bootstrapped (architecture only — no Gemini / no automation).",
      payload: {
        agents: AgentRegistry.listInstances().map((a) => a.kind),
        browserPort: getBrowserCapabilityPort().name,
      },
    });
  }

  static listAgents(): AgentInstance[] {
    AgentManager.bootstrap();
    return AgentRegistry.listInstances();
  }

  static listRunning(): AgentInstance[] {
    return AgentManager.listAgents().filter((a) =>
      ["planning", "running", "observing", "configuring"].includes(a.status)
    );
  }

  static getAgent(id: string): AgentInstance | null {
    AgentManager.bootstrap();
    return AgentRegistry.getInstance(id);
  }

  static getByKind(kind: AgentKind): AgentInstance | null {
    AgentManager.bootstrap();
    return AgentRegistry.getByKind(kind);
  }

  static updateSettings(agentId: string, patch: Partial<AgentSettings>) {
    return AgentRegistry.updateSettings(agentId, patch);
  }

  static start(agentId: string): AgentInstance | null {
    const agent = AgentManager.getAgent(agentId);
    if (!agent) return null;
    const store = getAgentStore();
    agent.status = "idle";
    agent.startedAt = store.stamp();
    agent.stoppedAt = null;
    agent.errorMessage = null;
    agent.updatedAt = store.stamp();
    AgentEventBus.emit({
      type: "agent.started",
      message: `${agent.name} started`,
      agentId: agent.id,
    });
    return agent;
  }

  static pause(agentId: string): AgentInstance | null {
    const agent = AgentManager.getAgent(agentId);
    if (!agent) return null;
    agent.status = "paused";
    agent.updatedAt = getAgentStore().stamp();
    AgentEventBus.emit({
      type: "agent.paused",
      message: `${agent.name} paused`,
      agentId: agent.id,
    });
    return agent;
  }

  static resume(agentId: string): AgentInstance | null {
    const agent = AgentManager.getAgent(agentId);
    if (!agent) return null;
    agent.status = "idle";
    agent.updatedAt = getAgentStore().stamp();
    AgentEventBus.emit({
      type: "agent.resumed",
      message: `${agent.name} resumed`,
      agentId: agent.id,
    });
    return agent;
  }

  static stop(agentId: string): AgentInstance | null {
    const agent = AgentManager.getAgent(agentId);
    if (!agent) return null;
    agent.status = "idle";
    agent.currentTaskId = null;
    agent.stoppedAt = getAgentStore().stamp();
    agent.updatedAt = agent.stoppedAt;
    AgentEventBus.emit({
      type: "agent.stopped",
      message: `${agent.name} stopped`,
      agentId: agent.id,
    });
    return agent;
  }

  static enqueueTask(input: EnqueueAgentTaskInput): AgentTask {
    AgentManager.bootstrap();
    let agent =
      (input.agentId ? AgentManager.getAgent(input.agentId) : null) ??
      (input.agentKind ? AgentManager.getByKind(input.agentKind) : null) ??
      AgentManager.getByKind("core");

    if (!agent) {
      throw new Error("No agent available to enqueue task");
    }

    const task = AgentQueue.enqueue({
      ...input,
      agentId: agent.id,
      agentKind: agent.kind,
    });

    agent.metrics.tasksQueued += 1;
    agent.metrics.lastActiveAt = getAgentStore().stamp();
    agent.updatedAt = agent.metrics.lastActiveAt!;
    return task;
  }

  /**
   * Architecture tick: plan → execute → observe for one queued task.
   */
  static async tick(agentId?: string): Promise<AgentTask | null> {
    AgentManager.bootstrap();
    const claimed = AgentQueue.claimNext(agentId);
    if (!claimed) return null;

    const agent = AgentManager.getAgent(claimed.agentId);
    if (!agent || agent.status === "paused") {
      AgentQueue.updateStatus(claimed.id, "queued");
      return null;
    }

    const store = getAgentStore();
    AgentEventBus.emit({
      type: "task.claimed",
      message: `Task claimed: ${claimed.title}`,
      agentId: agent.id,
      taskId: claimed.id,
    });

    agent.status = "planning";
    agent.currentTaskId = claimed.id;
    agent.updatedAt = store.stamp();
    AgentQueue.updateStatus(claimed.id, "planning");
    AgentEventBus.emit({
      type: "task.planning",
      message: `Planning: ${claimed.title}`,
      agentId: agent.id,
      taskId: claimed.id,
    });

    try {
      if (agent.configuration.settings.planningEnabled) {
        await AgentExecutor.ensurePlan(agent, claimed);
      }

      agent.status = "running";
      agent.updatedAt = store.stamp();
      AgentQueue.updateStatus(claimed.id, "executing");

      const plan = claimed.planId
        ? (await import("@/modules/ai-agents/planner")).AgentPlanner.getById(
            claimed.planId
          )
        : null;

      const execution = plan
        ? await AgentExecutor.executePlan(agent, claimed, plan)
        : {
            ok: true,
            result: { stub: true, note: "Planning disabled — empty execution" },
          };

      if (agent.configuration.settings.observationEnabled) {
        agent.status = "observing";
        AgentQueue.updateStatus(claimed.id, "observing");
        AgentObserver.observe({
          agent,
          task: claimed,
          summary: execution.ok
            ? `Task observed as successful: ${claimed.title}`
            : `Task observed as failed: ${claimed.title}`,
          data: execution.result,
          success: execution.ok,
        });
      }

      if (!execution.ok) {
        throw new Error(String(execution.result.error ?? "Execution failed"));
      }

      AgentQueue.updateStatus(claimed.id, "completed", {
        result: execution.result,
        errorMessage: null,
      });
      AgentEventBus.emit({
        type: "task.completed",
        message: `Task completed: ${claimed.title}`,
        agentId: agent.id,
        taskId: claimed.id,
      });

      agent.status = "idle";
      agent.currentTaskId = null;
      agent.metrics.tasksCompleted += 1;
      agent.metrics.tasksQueued = Math.max(0, agent.metrics.tasksQueued - 1);
      agent.metrics.memoryEntries = AgentMemory.list(agent.id).length;
      agent.metrics.eventsEmitted += 1;
      agent.metrics.lastActiveAt = store.stamp();
      agent.updatedAt = agent.metrics.lastActiveAt;

      if (agent.configuration.settings.memoryEnabled) {
        AgentMemory.write({
          agentId: agent.id,
          scope: "episodic",
          key: `completed:${claimed.id}`,
          value: { title: claimed.title, result: execution.result },
          tags: ["completed", agent.kind],
        });
      }

      return AgentQueue.getById(claimed.id);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Task failed";
      AgentQueue.updateStatus(claimed.id, "failed", { errorMessage: message });
      AgentEventBus.emit({
        type: "task.failed",
        level: "error",
        message: `Task failed: ${claimed.title} — ${message}`,
        agentId: agent.id,
        taskId: claimed.id,
      });
      AgentEventBus.emit({
        type: "agent.error",
        level: "error",
        message,
        agentId: agent.id,
        taskId: claimed.id,
      });

      agent.status = "failed";
      agent.errorMessage = message;
      agent.currentTaskId = null;
      agent.metrics.tasksFailed += 1;
      agent.updatedAt = store.stamp();
      return AgentQueue.getById(claimed.id);
    }
  }
}
