import { z } from "zod";

import {
  BUSINESS_SIZES,
  LEAD_STATUSES,
  RECOMMENDATION_PRIORITIES,
  RESEARCH_JOB_STATUSES,
  RESEARCH_PRIORITIES,
  RESEARCH_SOURCE_KEYS,
} from "@/types/lead-intelligence";

export const researchSourceKeySchema = z.enum(RESEARCH_SOURCE_KEYS);
export const researchPrioritySchema = z.enum(RESEARCH_PRIORITIES);
export const businessSizeSchema = z.enum(BUSINESS_SIZES);
export const researchJobStatusSchema = z.enum(RESEARCH_JOB_STATUSES);
export const leadStatusSchema = z.enum(LEAD_STATUSES);
export const recommendationPrioritySchema = z.enum(RECOMMENDATION_PRIORITIES);

export const researchJobCriteriaSchema = z.object({
  industry: z.string().min(1, "Industry is required").max(120),
  location: z.string().max(160).default(""),
  country: z.string().min(1).max(80).default("Sri Lanka"),
  province: z.string().max(80).default(""),
  district: z.string().max(80).default(""),
  keywords: z.array(z.string().min(1).max(60)).max(30).default([]),
  minimumRating: z.coerce.number().min(0).max(5).default(0),
  maximumCompanies: z.coerce.number().int().min(1).max(500).default(50),
  businessSize: businessSizeSchema.default("any"),
  sources: z
    .array(researchSourceKeySchema)
    .min(1, "Select at least one research source"),
});

export const createResearchJobSchema = z.object({
  name: z.string().min(2, "Job name is required").max(120),
  industry: z.string().min(1, "Industry is required").max(120),
  country: z.string().min(1).max(80).default("Sri Lanka"),
  province: z.string().max(80).default(""),
  district: z.string().max(80).default(""),
  location: z.string().max(160).optional().default(""),
  keywords: z.array(z.string().min(1).max(60)).max(30).default([]),
  minimumRating: z.coerce.number().min(0).max(5).default(0),
  maximumCompanies: z.coerce.number().int().min(1).max(500).default(50),
  businessSize: businessSizeSchema.default("any"),
  priority: researchPrioritySchema.default("medium"),
  sources: z
    .array(researchSourceKeySchema)
    .min(1, "Select at least one research source"),
  saveSearch: z.boolean().optional().default(false),
});

export const updateResearchJobSchema = createResearchJobSchema.partial().extend({
  status: researchJobStatusSchema.optional(),
});

export const leadRecordSchema = z.object({
  companyName: z.string().min(1).max(200),
  industry: z.string().max(120).nullable().optional(),
  phone: z.string().max(40).nullable().optional(),
  email: z.string().email().nullable().optional().or(z.literal("")),
  website: z.string().url().nullable().optional().or(z.literal("")),
  address: z.string().max(300).nullable().optional(),
  rating: z.coerce.number().min(0).max(5).nullable().optional(),
  leadScore: z.coerce.number().int().min(0).max(100).default(0),
  status: leadStatusSchema.default("new"),
  recommendedService: z.string().max(200).nullable().optional(),
  source: researchSourceKeySchema.default("business_directories"),
  jobId: z.string().nullable().optional(),
});

export const savedSearchSchema = z.object({
  name: z.string().min(2).max(120),
  criteria: researchJobCriteriaSchema,
  priority: researchPrioritySchema.default("medium"),
});

export const aiRecommendationSchema = z.object({
  companyName: z.string().min(1).max(200),
  priority: recommendationPrioritySchema.default("medium"),
  recommendedSolution: z.string().min(1).max(400),
  estimatedBudgetLkr: z.coerce.number().min(0).nullable().optional(),
  confidenceScore: z.coerce.number().int().min(0).max(100).default(50),
  rationale: z.string().max(1000).nullable().optional(),
  industry: z.string().max(120).nullable().optional(),
  leadId: z.string().nullable().optional(),
});

export type CreateResearchJobSchema = z.infer<typeof createResearchJobSchema>;
export type UpdateResearchJobSchema = z.infer<typeof updateResearchJobSchema>;
export type LeadRecordSchema = z.infer<typeof leadRecordSchema>;
export type AiRecommendationSchema = z.infer<typeof aiRecommendationSchema>;
