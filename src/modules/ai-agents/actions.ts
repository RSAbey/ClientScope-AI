"use server";

import { revalidatePath } from "next/cache";

import { AiAgentFramework } from "@/modules/ai-agents/framework";
import {
  enqueueAgentTaskSchema,
  updateAgentSettingsSchema,
  writeMemorySchema,
} from "@/schemas/ai-agents";
import { AGENT_KINDS } from "@/types/ai-agents";
import type { AgentKind } from "@/types/ai-agents";

function revalidateAgents() {
  [
    "/app/agents",
    "/app/agents/running",
    "/app/agents/completed",
    "/app/agents/queued",
    "/app/agents/memory",
    "/app/agents/logs",
    "/app/agents/metrics",
  ].forEach((path) => revalidatePath(path));
}

export async function bootstrapAgentsAction(): Promise<void> {
  AiAgentFramework.bootstrap();
  revalidateAgents();
}

export async function enqueueAgentTaskAction(formData: FormData): Promise<void> {
  AiAgentFramework.bootstrap();
  const kindRaw = String(formData.get("agentKind") ?? "core");
  const agentKind = AGENT_KINDS.includes(kindRaw as AgentKind)
    ? (kindRaw as AgentKind)
    : "core";

  let input: Record<string, unknown> = {};
  const inputRaw = String(formData.get("inputJson") ?? "").trim();
  if (inputRaw) {
    try {
      input = JSON.parse(inputRaw) as Record<string, unknown>;
    } catch {
      input = { note: inputRaw };
    }
  }

  const parsed = enqueueAgentTaskSchema.safeParse({
    agentKind,
    title: String(formData.get("title") ?? ""),
    input,
    priority: Number(formData.get("priority") ?? 50),
  });
  if (!parsed.success) return;

  AiAgentFramework.manager.enqueueTask(parsed.data);
  revalidateAgents();
}

export async function tickAgentAction(formData: FormData): Promise<void> {
  const agentId = String(formData.get("agentId") ?? "") || undefined;
  await AiAgentFramework.manager.tick(agentId);
  revalidateAgents();
}

export async function pauseAgentAction(formData: FormData): Promise<void> {
  AiAgentFramework.manager.pause(String(formData.get("agentId") ?? ""));
  revalidateAgents();
}

export async function resumeAgentAction(formData: FormData): Promise<void> {
  AiAgentFramework.manager.resume(String(formData.get("agentId") ?? ""));
  revalidateAgents();
}

export async function startAgentAction(formData: FormData): Promise<void> {
  AiAgentFramework.manager.start(String(formData.get("agentId") ?? ""));
  revalidateAgents();
}

export async function writeAgentMemoryAction(formData: FormData): Promise<void> {
  const parsed = writeMemorySchema.safeParse({
    agentId: String(formData.get("agentId") ?? ""),
    scope: String(formData.get("scope") ?? "working"),
    key: String(formData.get("key") ?? ""),
    value: String(formData.get("value") ?? ""),
    tags: String(formData.get("tags") ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
  });
  if (!parsed.success) return;
  AiAgentFramework.memory.write(parsed.data);
  revalidateAgents();
}

export async function updateAgentSettingsAction(formData: FormData): Promise<void> {
  const parsed = updateAgentSettingsSchema.safeParse({
    agentId: String(formData.get("agentId") ?? ""),
    maxConcurrentTasks: formData.get("maxConcurrentTasks")
      ? Number(formData.get("maxConcurrentTasks"))
      : undefined,
    planningEnabled: formData.get("planningEnabled") === "on",
    observationEnabled: formData.get("observationEnabled") === "on",
    memoryEnabled: formData.get("memoryEnabled") === "on",
    browserAccessEnabled: formData.get("browserAccessEnabled") === "on",
    llmProvider: String(formData.get("llmProvider") ?? "none"),
  });
  if (!parsed.success) return;
  const { agentId, ...patch } = parsed.data;
  AiAgentFramework.manager.updateSettings(agentId, patch);
  revalidateAgents();
}

export async function clearAgentLogsAction(): Promise<void> {
  AiAgentFramework.events.clear();
  revalidateAgents();
}
