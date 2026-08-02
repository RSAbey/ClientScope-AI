"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  ResearchJobService,
  ResearchQueueService,
  ResearchSettingsService,
  ResearchSourceService,
  SavedSearchService,
} from "@/modules/research/services";
import { BUSINESS_SIZES, RESEARCH_PRIORITIES, RESEARCH_SOURCE_KEYS } from "@/types/research";
import type {
  BusinessSize,
  ResearchPriority,
  ResearchSourceKey,
} from "@/types/research";

export type ResearchActionResult = {
  success: boolean;
  message: string;
  jobId?: string;
};

function parseSources(formData: FormData): ResearchSourceKey[] {
  const selected = formData.getAll("sources").map(String);
  return RESEARCH_SOURCE_KEYS.filter((key) => selected.includes(key));
}

function asPriority(value: string): ResearchPriority {
  return RESEARCH_PRIORITIES.includes(value as ResearchPriority)
    ? (value as ResearchPriority)
    : "medium";
}

function asBusinessSize(value: string): BusinessSize {
  return BUSINESS_SIZES.includes(value as BusinessSize)
    ? (value as BusinessSize)
    : "any";
}

function revalidateResearch() {
  revalidatePath("/app/research");
  revalidatePath("/app/research/jobs");
  revalidatePath("/app/research/queue");
  revalidatePath("/app/research/monitor");
  revalidatePath("/app/research/leads");
  revalidatePath("/app/research/history");
  revalidatePath("/app/research/saved");
  revalidatePath("/app/research/sources");
  revalidatePath("/app/research/settings");
}

export async function createResearchJobAction(
  formData: FormData
): Promise<void> {
  const name = String(formData.get("name") ?? "").trim();
  const industry = String(formData.get("industry") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const country = String(formData.get("country") ?? "").trim();
  const province = String(formData.get("province") ?? "").trim();
  const district = String(formData.get("district") ?? "").trim();
  const minimumRating = Number(formData.get("minimumRating") ?? 0);
  const maximumCompanies = Number(formData.get("maximumCompanies") ?? 50);
  const priority = asPriority(String(formData.get("priority") ?? "medium"));
  const businessSize = asBusinessSize(String(formData.get("businessSize") ?? "any"));
  const sources = parseSources(formData);

  if (!name || !industry) {
    return;
  }

  if (sources.length === 0) {
    return;
  }

  if (Number.isNaN(maximumCompanies) || maximumCompanies < 1) {
    return;
  }

  const job = ResearchJobService.create({
    name,
    industry,
    location,
    country: country || "Sri Lanka",
    province,
    district,
    minimumRating: Number.isNaN(minimumRating) ? 0 : Math.min(5, Math.max(0, minimumRating)),
    maximumCompanies: Math.min(500, maximumCompanies),
    priority,
    businessSize,
    sources,
  });

  const saveSearch = formData.get("saveSearch") === "on";
  if (saveSearch) {
    SavedSearchService.saveFromJob(job);
  }

  revalidateResearch();
  redirect(`/app/research/jobs/${job.id}`);
}

export async function advanceResearchQueueAction(): Promise<void> {
  ResearchQueueService.tickWorker();
  revalidateResearch();
}

export async function pauseResearchJobAction(jobId: string): Promise<ResearchActionResult> {
  const job = ResearchQueueService.pause(jobId);
  revalidateResearch();
  if (!job) return { success: false, message: "Job not found." };
  return { success: true, message: "Job paused.", jobId };
}

export async function pauseResearchJobFormAction(formData: FormData) {
  await pauseResearchJobAction(String(formData.get("jobId") ?? ""));
}

export async function resumeResearchJobAction(jobId: string): Promise<ResearchActionResult> {
  const job = ResearchQueueService.resume(jobId);
  revalidateResearch();
  if (!job) return { success: false, message: "Job not found." };
  return { success: true, message: "Job resumed.", jobId };
}

export async function resumeResearchJobFormAction(formData: FormData) {
  await resumeResearchJobAction(String(formData.get("jobId") ?? ""));
}

export async function cancelResearchJobAction(jobId: string): Promise<ResearchActionResult> {
  const job = ResearchQueueService.cancel(jobId);
  revalidateResearch();
  if (!job) return { success: false, message: "Job not found." };
  return { success: true, message: "Job cancelled.", jobId };
}

export async function cancelResearchJobFormAction(formData: FormData) {
  await cancelResearchJobAction(String(formData.get("jobId") ?? ""));
}

export async function toggleResearchSourceAction(
  key: string,
  enabled: boolean
): Promise<ResearchActionResult> {
  const source = ResearchSourceService.toggle(key as ResearchSourceKey, enabled);
  revalidateResearch();
  if (!source) return { success: false, message: "Source not found." };
  return {
    success: true,
    message: `${source.name} ${enabled ? "enabled" : "disabled"}.`,
  };
}

export async function toggleResearchSourceFormAction(formData: FormData) {
  const key = String(formData.get("key") ?? "");
  const enabled = formData.get("enabled") === "true";
  await toggleResearchSourceAction(key, enabled);
}

export async function updateResearchSettingsAction(
  formData: FormData
): Promise<void> {
  const defaultMaxCompanies = Number(formData.get("defaultMaxCompanies") ?? 50);
  const maxConcurrentJobs = Number(formData.get("maxConcurrentJobs") ?? 2);
  const defaultPriority = asPriority(String(formData.get("defaultPriority") ?? "medium"));
  const defaultSources = parseSources(formData);

  ResearchSettingsService.update({
    defaultMaxCompanies: Math.max(1, defaultMaxCompanies),
    maxConcurrentJobs: Math.max(1, Math.min(10, maxConcurrentJobs)),
    defaultPriority,
    defaultSources:
      defaultSources.length > 0
        ? defaultSources
        : ResearchSettingsService.get().defaultSources,
    autoPauseOnFailure: formData.get("autoPauseOnFailure") === "on",
    notifyOnComplete: formData.get("notifyOnComplete") === "on",
  });

  revalidateResearch();
}
