import { DEFAULT_AGENT_SETTINGS } from "@/constants/ai-agents";
import { AGENT_KIND_LABELS } from "@/constants/ai-agents";
import { AgentEventBus } from "@/modules/ai-agents/events";
import { getAgentStore } from "@/modules/ai-agents/store";
import type {
  AgentConfiguration,
  AgentDefinition,
  AgentInstance,
  AgentKind,
  AgentMetrics,
  AgentSettings,
} from "@/types/ai-agents";

function emptyMetrics(): AgentMetrics {
  return {
    tasksQueued: 0,
    tasksRunning: 0,
    tasksCompleted: 0,
    tasksFailed: 0,
    memoryEntries: 0,
    eventsEmitted: 0,
    averageTaskDurationMs: null,
    lastActiveAt: null,
  };
}

/**
 * Agent Registry — register unlimited future agent definitions.
 */
export class AgentRegistry {
  private static definitions = new Map<AgentKind, AgentDefinition>();

  static register(definition: AgentDefinition): void {
    AgentRegistry.definitions.set(definition.kind, definition);
    AgentEventBus.emit({
      type: "agent.registered",
      message: `Agent definition registered: ${definition.kind}`,
      payload: { kind: definition.kind },
    });
  }

  static getDefinition(kind: AgentKind): AgentDefinition | null {
    return AgentRegistry.definitions.get(kind) ?? null;
  }

  static listDefinitions(): AgentDefinition[] {
    return [...AgentRegistry.definitions.values()];
  }

  static createInstance(kind: AgentKind): AgentInstance {
    const definition = AgentRegistry.getDefinition(kind);
    if (!definition) {
      throw new Error(`No agent definition registered for kind: ${kind}`);
    }

    const store = getAgentStore();
    const existing = store.agents.find((a) => a.kind === kind);
    if (existing) return existing;

    const configuration = definition.createConfiguration();
    const stamp = store.stamp();
    const instance: AgentInstance = {
      id: store.createId("agent"),
      kind,
      name: configuration.name,
      status: "idle",
      configuration,
      metrics: emptyMetrics(),
      currentTaskId: null,
      errorMessage: null,
      createdAt: stamp,
      updatedAt: stamp,
      startedAt: null,
      stoppedAt: null,
    };
    store.agents.push(instance);
    store.framework.registeredAgents = store.agents.length;
    store.framework.updatedAt = stamp;

    AgentEventBus.emit({
      type: "agent.registered",
      message: `${AGENT_KIND_LABELS[kind]} instance created`,
      agentId: instance.id,
      payload: { kind },
    });

    return instance;
  }

  static listInstances(): AgentInstance[] {
    return [...getAgentStore().agents].sort((a, b) =>
      a.kind.localeCompare(b.kind)
    );
  }

  static getInstance(id: string): AgentInstance | null {
    return getAgentStore().agents.find((a) => a.id === id) ?? null;
  }

  static getByKind(kind: AgentKind): AgentInstance | null {
    return getAgentStore().agents.find((a) => a.kind === kind) ?? null;
  }

  static updateSettings(
    agentId: string,
    patch: Partial<AgentSettings>
  ): AgentInstance | null {
    const agent = AgentRegistry.getInstance(agentId);
    if (!agent) return null;
    agent.configuration.settings = {
      ...agent.configuration.settings,
      ...patch,
    };
    agent.updatedAt = getAgentStore().stamp();
    return agent;
  }

  static defaultConfiguration(
    kind: AgentKind,
    extras: Partial<AgentConfiguration> = {}
  ): AgentConfiguration {
    return {
      kind,
      name: AGENT_KIND_LABELS[kind],
      description: extras.description ?? `${AGENT_KIND_LABELS[kind]} architecture stub`,
      version: extras.version ?? "0.1.0",
      capabilities: extras.capabilities ?? [],
      settings: { ...DEFAULT_AGENT_SETTINGS, ...(extras.settings ?? {}) },
    };
  }
}
