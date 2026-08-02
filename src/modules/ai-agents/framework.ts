import { getBrowserCapabilityPort } from "@/modules/ai-agents/browser-bridge";
import { AgentEventBus } from "@/modules/ai-agents/events";
import { AgentManager } from "@/modules/ai-agents/manager";
import { AgentMemory } from "@/modules/ai-agents/memory";
import { AgentObserver } from "@/modules/ai-agents/observer";
import { AgentPlanner } from "@/modules/ai-agents/planner";
import { AgentQueue } from "@/modules/ai-agents/queue";
import { AgentRegistry } from "@/modules/ai-agents/registry";
import { AgentState } from "@/modules/ai-agents/state";
import { AgentExecutor } from "@/modules/ai-agents/executor";
import type { AgentFrameworkMetrics } from "@/types/ai-agents";

/** Top-level facade for the Enterprise AI Agent Framework. */
export class AiAgentFramework {
  static manager = AgentManager;
  static registry = AgentRegistry;
  static state = AgentState;
  static events = AgentEventBus;
  static queue = AgentQueue;
  static memory = AgentMemory;
  static planner = AgentPlanner;
  static executor = AgentExecutor;
  static observer = AgentObserver;

  static bootstrap() {
    AgentManager.bootstrap();
  }

  static getMetrics(): AgentFrameworkMetrics {
    AgentManager.bootstrap();
    const agents = AgentManager.listAgents();
    const events = AgentEventBus.list(500);
    const framework = AgentState.get();

    return {
      frameworkStatus: framework.status,
      agentsTotal: agents.length,
      agentsRunning: AgentManager.listRunning().length,
      agentsIdle: agents.filter((a) => a.status === "idle").length,
      tasksQueued: AgentQueue.listQueued().length,
      tasksRunning: AgentQueue.listRunning().length,
      tasksCompleted: AgentQueue.listCompleted().length,
      tasksFailed: AgentQueue.list().filter((t) => t.status === "failed").length,
      memoryEntries: AgentMemory.list().length,
      eventCount: events.length,
      errorCount: events.filter((e) => e.level === "error").length,
      browserBridgeAvailable: getBrowserCapabilityPort().isAvailable(),
    };
  }
}
