import { AgentEventBus } from "@/modules/ai-agents/events";
import { AgentMemory } from "@/modules/ai-agents/memory";
import { AgentPlanner } from "@/modules/ai-agents/planner";
import { getAgentStore } from "@/modules/ai-agents/store";
import { getBrowserCapabilityPort } from "@/modules/ai-agents/browser-bridge";
import type { AgentInstance, AgentPlan, AgentTask } from "@/types/ai-agents";

/**
 * Agent Executor — runs plan steps as architecture stubs.
 * No Gemini, no scraping, no Playwright.
 */
export class AgentExecutor {
  static async executePlan(
    agent: AgentInstance,
    task: AgentTask,
    plan: AgentPlan
  ): Promise<{ ok: boolean; result: Record<string, unknown> }> {
    const store = getAgentStore();
    AgentEventBus.emit({
      type: "task.executing",
      message: `Executing plan for: ${task.title}`,
      agentId: agent.id,
      taskId: task.id,
      payload: { planId: plan.id },
    });

    for (const step of plan.steps) {
      step.status = "running";
      plan.updatedAt = store.stamp();

      try {
        if (step.tool === "browser" && agent.configuration.settings.browserAccessEnabled) {
          const port = getBrowserCapabilityPort();
          const response = await port.requestSession(
            `agent:${agent.kind}:${task.id}`
          );
          step.output = { browser: response };
          if (!response.accepted) {
            // Interface-only denial is expected in Sprint 04.
            step.status = "completed";
            step.output = {
              browser: response,
              note: "Browser interface contacted — automation not implemented",
            };
          } else {
            step.status = "completed";
          }
        } else if (step.tool === "memory" && agent.configuration.settings.memoryEnabled) {
          AgentMemory.write({
            agentId: agent.id,
            scope: "working",
            key: `task:${task.id}`,
            value: { title: task.title, input: task.input },
            tags: [agent.kind, "task"],
          });
          step.output = { remembered: true };
          step.status = "completed";
        } else {
          // Architecture stub — future tools / LLM plug in here.
          step.output = {
            stub: true,
            tool: step.tool,
            message: "Step completed without external AI/automation",
          };
          step.status = "completed";
        }
      } catch (error) {
        step.status = "failed";
        step.output = {
          error: error instanceof Error ? error.message : "Step failed",
        };
        plan.updatedAt = store.stamp();
        return {
          ok: false,
          result: { failedStep: step.id, error: step.output.error },
        };
      }
    }

    plan.updatedAt = store.stamp();
    AgentEventBus.emit({
      type: "plan.updated",
      message: `Plan finished for: ${task.title}`,
      agentId: agent.id,
      taskId: task.id,
      payload: { planId: plan.id },
    });

    return {
      ok: true,
      result: {
        stub: true,
        agentKind: agent.kind,
        stepsCompleted: plan.steps.filter((s) => s.status === "completed").length,
        note: "Architecture execution only — no LLM or automation",
      },
    };
  }

  static async ensurePlan(agent: AgentInstance, task: AgentTask): Promise<AgentPlan> {
    if (task.planId) {
      const existing = AgentPlanner.getById(task.planId);
      if (existing) return existing;
    }
    const plan = AgentPlanner.createPlan(agent, task);
    task.planId = plan.id;
    task.updatedAt = getAgentStore().stamp();
    return plan;
  }
}
