import { AgentEventBus } from "@/modules/ai-agents/events";
import { getAgentStore } from "@/modules/ai-agents/store";
import type { AgentInstance, AgentPlan, AgentTask } from "@/types/ai-agents";

/** Creates architecture plans — no LLM calls in Sprint 04. */
export class AgentPlanner {
  static createPlan(agent: AgentInstance, task: AgentTask): AgentPlan {
    const store = getAgentStore();
    const stamp = store.stamp();
    const steps = defaultStepsForKind(agent.kind, task);

    const plan: AgentPlan = {
      id: store.createId("plan"),
      agentId: agent.id,
      taskId: task.id,
      goal: task.title,
      steps,
      createdAt: stamp,
      updatedAt: stamp,
    };
    store.plans.unshift(plan);

    AgentEventBus.emit({
      type: "plan.created",
      message: `Plan created for task: ${task.title}`,
      agentId: agent.id,
      taskId: task.id,
      payload: { planId: plan.id, steps: steps.length },
    });

    return plan;
  }

  static getById(id: string): AgentPlan | null {
    return getAgentStore().plans.find((p) => p.id === id) ?? null;
  }

  static listByAgent(agentId: string): AgentPlan[] {
    return getAgentStore().plans.filter((p) => p.agentId === agentId);
  }
}

function defaultStepsForKind(kind: AgentInstance["kind"], task: AgentTask) {
  const store = getAgentStore();
  const mk = (title: string, tool: string | null) => ({
    id: store.createId("step"),
    title,
    status: "pending" as const,
    tool,
    input: { taskTitle: task.title },
    output: null,
  });

  switch (kind) {
    case "sales":
      return [
        mk("Understand opportunity context", "context"),
        mk("Draft outreach strategy", "planner"),
        mk("Prepare CRM notes stub", "crm"),
      ];
    case "research":
      return [
        mk("Load research criteria", "memory"),
        mk("Request browser capability (interface only)", "browser"),
        mk("Normalize findings stub", "normalize"),
      ];
    case "proposal":
      return [
        mk("Collect proposal inputs", "context"),
        mk("Structure proposal outline", "planner"),
        mk("Prepare export stub", "export"),
      ];
    case "email":
      return [
        mk("Select email template stub", "template"),
        mk("Personalize message stub", "copy"),
        mk("Queue send stub", "email"),
      ];
    case "ceo":
      return [
        mk("Aggregate KPI stubs", "analytics"),
        mk("Build executive brief", "planner"),
        mk("Flag risks stub", "risk"),
      ];
    case "core":
    default:
      return [
        mk("Parse task input", "parser"),
        mk("Route to specialist agent stub", "router"),
        mk("Record outcome", "memory"),
      ];
  }
}
