import { z } from "zod";

import {
  BROWSER_EVENT_TYPES,
  BROWSER_QUEUE_STATUSES,
  BROWSER_SESSION_STATUSES,
  ENGINE_STATES,
  LOG_LEVELS,
  PIPELINE_STAGES,
  VALIDATION_CHECKS,
} from "@/types/browser-research";

export const browserSessionStatusSchema = z.enum(BROWSER_SESSION_STATUSES);
export const browserQueueStatusSchema = z.enum(BROWSER_QUEUE_STATUSES);
export const browserEventTypeSchema = z.enum(BROWSER_EVENT_TYPES);
export const pipelineStageSchema = z.enum(PIPELINE_STAGES);
export const validationCheckSchema = z.enum(VALIDATION_CHECKS);
export const engineStateSchema = z.enum(ENGINE_STATES);
export const logLevelSchema = z.enum(LOG_LEVELS);

export const createSessionSchema = z.object({
  label: z.string().min(1).max(120).optional(),
  jobId: z.string().max(80).nullable().optional(),
  targetUrl: z
    .string()
    .url("Must be a valid URL")
    .nullable()
    .optional()
    .or(z.literal("").transform(() => null)),
});

export const navigationRequestSchema = z.object({
  sessionId: z.string().min(1),
  url: z.string().url(),
  waitUntil: z.enum(["load", "domcontentloaded", "networkidle"]).optional(),
  timeoutMs: z.coerce.number().int().min(1000).max(120000).optional(),
});

export const dispatchRequestSchema = z.object({
  jobId: z.string().min(1),
  targetUrl: z.string().url().nullable().optional(),
  priority: z.coerce.number().int().min(1).max(100).optional(),
  label: z.string().max(120).optional(),
});

export const enqueueBrowserTaskSchema = z.object({
  jobId: z.string().nullable().optional(),
  sessionId: z.string().nullable().optional(),
  action: z.enum(["navigate", "research", "validate", "close_session"]),
  targetUrl: z.string().url().nullable().optional(),
  priority: z.coerce.number().int().min(1).max(100).default(50),
});

export const leadValidationInputSchema = z.object({
  leadId: z.string().nullable().optional(),
  companyName: z.string().min(1).max(200),
  phone: z.string().max(40).nullable().optional(),
  email: z.string().email().nullable().optional().or(z.literal("")),
  website: z.string().url().nullable().optional().or(z.literal("")),
  rating: z.coerce.number().min(0).max(5).nullable().optional(),
  industry: z.string().max(120).nullable().optional(),
});

export const engineConfigSchema = z.object({
  maxSessions: z.coerce.number().int().min(1).max(20).default(3),
});

export type CreateSessionSchema = z.infer<typeof createSessionSchema>;
export type NavigationRequestSchema = z.infer<typeof navigationRequestSchema>;
export type DispatchRequestSchema = z.infer<typeof dispatchRequestSchema>;
export type EnqueueBrowserTaskSchema = z.infer<typeof enqueueBrowserTaskSchema>;
export type LeadValidationInputSchema = z.infer<typeof leadValidationInputSchema>;
