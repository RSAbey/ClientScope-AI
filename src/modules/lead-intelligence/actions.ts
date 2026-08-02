"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  AiRecommendationService,
  LeadDatabaseService,
  ResearchJobService,
  ResearchQueueService,
  SavedSearchService,
} from "@/modules/lead-intelligence/services";
import { createResearchJobSchema, updateResearchJobSchema } from "@/schemas/lead-intelligence";
import { RESEARCH_SOURCE_KEYS } from "@/types/lead-intelligence";
import type { ResearchSourceKey } from "@/types/lead-intelligence";

function revalidateLeadIntelligence() {
  const paths = [
    "/app/research",
    "/app/research/jobs",
    "/app/research/queue",
    "/app/research/leads",
    "/app/research/history",
    "/app/research/saved",
    "/app/research/recommendations",
  ];
  paths.forEach((path) => revalidatePath(path));
}

function parseKeywords(raw: string): string[] {
  return raw
    .split(/[,|\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function parseSources(formData: FormData): ResearchSourceKey[] {
  const selected = formData.getAll("sources").map(String);
  return RESEARCH_SOURCE_KEYS.filter((key) => selected.includes(key));
}

function formToJobInput(formData: FormData) {
  return {
    name: String(formData.get("name") ?? ""),
    industry: String(formData.get("industry") ?? ""),
    country: String(formData.get("country") ?? "Sri Lanka"),
    province: String(formData.get("province") ?? ""),
    district: String(formData.get("district") ?? ""),
    location: String(formData.get("location") ?? ""),
    keywords: parseKeywords(String(formData.get("keywords") ?? "")),
    minimumRating: Number(formData.get("minimumRating") ?? 0),
    maximumCompanies: Number(formData.get("maximumCompanies") ?? 50),
    businessSize: String(formData.get("businessSize") ?? "any"),
    priority: String(formData.get("priority") ?? "medium"),
    sources: parseSources(formData),
    saveSearch: formData.get("saveSearch") === "on",
  };
}

export async function createResearchJobAction(formData: FormData): Promise<void> {
  const parsed = createResearchJobSchema.safeParse(formToJobInput(formData));
  if (!parsed.success) return;

  const job = await ResearchJobService.create(parsed.data);
  revalidateLeadIntelligence();
  redirect(`/app/research/jobs/${job.id}`);
}

export async function updateResearchJobAction(formData: FormData): Promise<void> {
  const jobId = String(formData.get("jobId") ?? "");
  if (!jobId) return;

  const parsed = updateResearchJobSchema.safeParse(formToJobInput(formData));
  if (!parsed.success) return;

  await ResearchJobService.update(jobId, parsed.data);
  revalidateLeadIntelligence();
  redirect(`/app/research/jobs/${jobId}`);
}

export async function deleteResearchJobAction(formData: FormData): Promise<void> {
  const jobId = String(formData.get("jobId") ?? "");
  if (!jobId) return;
  await ResearchJobService.delete(jobId);
  revalidateLeadIntelligence();
  redirect("/app/research/jobs");
}

export async function pauseResearchJobFormAction(formData: FormData): Promise<void> {
  await ResearchQueueService.pause(String(formData.get("jobId") ?? ""));
  revalidateLeadIntelligence();
}

export async function resumeResearchJobFormAction(formData: FormData): Promise<void> {
  await ResearchQueueService.resume(String(formData.get("jobId") ?? ""));
  revalidateLeadIntelligence();
}

export async function cancelResearchJobFormAction(formData: FormData): Promise<void> {
  await ResearchQueueService.cancel(String(formData.get("jobId") ?? ""));
  revalidateLeadIntelligence();
}

export async function advanceResearchQueueAction(): Promise<void> {
  await ResearchQueueService.tickWorker();
  revalidateLeadIntelligence();
}

export async function deleteSavedSearchAction(formData: FormData): Promise<void> {
  await SavedSearchService.delete(String(formData.get("id") ?? ""));
  revalidateLeadIntelligence();
}

export async function deleteLeadAction(formData: FormData): Promise<void> {
  await LeadDatabaseService.delete(String(formData.get("id") ?? ""));
  revalidateLeadIntelligence();
}

export async function deleteRecommendationAction(formData: FormData): Promise<void> {
  await AiRecommendationService.delete(String(formData.get("id") ?? ""));
  revalidateLeadIntelligence();
}
