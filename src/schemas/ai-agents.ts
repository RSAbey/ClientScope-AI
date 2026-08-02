import { z } from "zod";

import {
  AGENT_KINDS,
  AGENT_STATUSES,
  AGENT_TASK_STATUSES,
  MEMORY_SCOPES,
} from "@/types/ai-agents";

export const agentKindSchema = z.enum(AGENT_KINDS);
export const agentStatusSchema = z.enum(AGENT_STATUSES);
export const agentTaskStatusSchema = z.enum(AGENT_TASK_STATUSES);
export const memoryScopeSchema = z.enum(MEMORY_SCOPES);

export const agentSettingsSchema = z.object({
  maxConcurrentTasks: z.coerce.number().int().min(1).max(20).default(2),
  planningEnabled: z.boolean().default(true),
  observationEnabled: z.boolean().default(true),
  memoryEnabled: z.boolean().default(true),
  browserAccessEnabled: z.boolean().default(false),
  llmProvider: z.enum(["none", "gemini", "openai", "custom"]).default("none"),
  temperature: z.coerce.number().min(0).max(2).default(0.4),
  maxTokens: z.coerce.number().int().min(256).max(128000).default(4096),
});

export const enqueueAgentTaskSchema = z.object({
  agentId: z.string().min(1).optional(),
  agentKind: agentKindSchema.optional(),
  title: z.string().min(2).max(200),
  input: z.record(z.string(), z.unknown()).optional().default({}),
  priority: z.coerce.number().int().min(1).max(100).default(50),
});

export const writeMemorySchema = z.object({
  agentId: z.string().min(1),
  scope: memoryScopeSchema.default("working"),
  key: z.string().min(1).max(120),
  value: z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.record(z.string(), z.unknown()),
  ]),
  tags: z.array(z.string()).max(20).optional().default([]),
});

export const updateAgentSettingsSchema = z.object({
  agentId: z.string().min(1),
  maxConcurrentTasks: z.coerce.number().int().min(1).max(20).optional(),
  planningEnabled: z.boolean().optional(),
  observationEnabled: z.boolean().optional(),
  memoryEnabled: z.boolean().optional(),
  browserAccessEnabled: z.boolean().optional(),
  llmProvider: z.enum(["none", "gemini", "openai", "custom"]).optional(),
  temperature: z.coerce.number().min(0).max(2).optional(),
  maxTokens: z.coerce.number().int().min(256).max(128000).optional(),
});

export type EnqueueAgentTaskSchema = z.infer<typeof enqueueAgentTaskSchema>;
export type WriteMemorySchema = z.infer<typeof writeMemorySchema>;
export type UpdateAgentSettingsSchema = z.infer<typeof updateAgentSettingsSchema>;
