import { getLeadStore } from "@/modules/lead-intelligence/store";
import type {
  AiRecommendation,
  CreateResearchJobInput,
  HistoryStatistics,
  LeadIntelligenceMetrics,
  LeadRecord,
  LeadStatus,
  RecommendationPriority,
  ResearchJob,
  ResearchJobStatus,
  ResearchLog,
  ResearchPriority,
  ResearchQueueItem,
  SavedSearch,
  UpdateResearchJobInput,
} from "@/types/lead-intelligence";

const PRIORITY_WEIGHT: Record<ResearchPriority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

type BackendMode = "memory" | "supabase";

/**
 * Architecture switch — Supabase tables from migration 002.
 * Falls back to memory when tables are missing or env is incomplete.
 */
let preferredBackend: BackendMode = "supabase";

export function setLeadIntelligenceBackend(mode: BackendMode) {
  preferredBackend = mode;
}

function sortQueue(items: ResearchQueueItem[], jobs: ResearchJob[]) {
  return [...items].sort((a, b) => {
    const jobA = jobs.find((j) => j.id === a.jobId);
    const jobB = jobs.find((j) => j.id === b.jobId);
    const pA = PRIORITY_WEIGHT[jobA?.priority ?? a.priority];
    const pB = PRIORITY_WEIGHT[jobB?.priority ?? b.priority];
    if (pA !== pB) return pB - pA;
    return a.position - b.position;
  });
}

function reindexQueue(queue: ResearchQueueItem[]) {
  const store = getLeadStore();
  queue.forEach((item, index) => {
    item.position = index + 1;
    item.updatedAt = store.stamp();
  });
}

function appendLog(
  jobId: string,
  message: string,
  level: ResearchLog["level"] = "info",
  context: Record<string, unknown> | null = null
) {
  const store = getLeadStore();
  store.logs.unshift({
    id: store.createId("log"),
    jobId,
    level,
    message,
    context,
    createdAt: store.stamp(),
  });
}

async function trySupabase() {
  if (preferredBackend !== "supabase") return null;
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }
  try {
    const { createClient } = await import("@/lib/supabase/server");
    return await createClient();
  } catch {
    return null;
  }
}

function isMissingRelation(error: { code?: string; message?: string } | null) {
  if (!error) return false;
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    /Could not find the table/i.test(error.message ?? "") ||
    /relation .* does not exist/i.test(error.message ?? "")
  );
}

/** Placeholder Supabase CRUD — wired for migration 002 tables. */
export class LeadIntelligenceSupabaseRepository {
  static async listJobs(): Promise<ResearchJob[] | null> {
    const supabase = await trySupabase();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("research_jobs")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      if (isMissingRelation(error)) return null;
      throw error;
    }
    return (data ?? []).map(mapJobRow);
  }

  static async insertJob(_input: CreateResearchJobInput): Promise<ResearchJob | null> {
    const supabase = await trySupabase();
    if (!supabase) return null;
    // Placeholder: full insert mapping lands when migration is applied & auth session available.
    return null;
  }

  static async updateJob(
    _id: string,
    _patch: UpdateResearchJobInput
  ): Promise<ResearchJob | null> {
    const supabase = await trySupabase();
    if (!supabase) return null;
    return null;
  }

  static async deleteJob(_id: string): Promise<boolean | null> {
    const supabase = await trySupabase();
    if (!supabase) return null;
    return null;
  }

  static async listLeads(): Promise<LeadRecord[] | null> {
    const supabase = await trySupabase();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      if (isMissingRelation(error)) return null;
      throw error;
    }
    return (data ?? []).map(mapLeadRow);
  }

  static async listRecommendations(): Promise<AiRecommendation[] | null> {
    const supabase = await trySupabase();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("ai_recommendations")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      if (isMissingRelation(error)) return null;
      throw error;
    }
    return (data ?? []).map(mapRecommendationRow);
  }
}

function mapJobRow(row: Record<string, unknown>): ResearchJob {
  return {
    id: String(row.id),
    name: String(row.name ?? ""),
    status: row.status as ResearchJobStatus,
    priority: row.priority as ResearchPriority,
    criteria: {
      industry: String(row.industry ?? ""),
      location: String(row.location ?? ""),
      country: String(row.country ?? ""),
      province: String(row.province ?? ""),
      district: String(row.district ?? ""),
      keywords: Array.isArray(row.keywords) ? (row.keywords as string[]) : [],
      minimumRating: Number(row.minimum_rating ?? 0),
      maximumCompanies: Number(row.maximum_companies ?? 50),
      businessSize: row.business_size as ResearchJob["criteria"]["businessSize"],
      sources: Array.isArray(row.sources)
        ? (row.sources as ResearchJob["criteria"]["sources"])
        : [],
    },
    createdBy: (row.created_by as string) ?? null,
    queuePosition: (row.queue_position as number) ?? null,
    companiesCollected: Number(row.companies_collected ?? 0),
    successCount: Number(row.success_count ?? 0),
    failureCount: Number(row.failure_count ?? 0),
    startedAt: (row.started_at as string) ?? null,
    completedAt: (row.completed_at as string) ?? null,
    durationMs: (row.duration_ms as number) ?? null,
    errorMessage: (row.error_message as string) ?? null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapLeadRow(row: Record<string, unknown>): LeadRecord {
  return {
    id: String(row.id),
    jobId: (row.job_id as string) ?? null,
    companyName: String(row.company_name ?? ""),
    industry: (row.industry as string) ?? null,
    phone: (row.phone as string) ?? null,
    email: (row.email as string) ?? null,
    website: (row.website as string) ?? null,
    address: (row.address as string) ?? null,
    location: (row.location as string) ?? null,
    country: (row.country as string) ?? null,
    province: (row.province as string) ?? null,
    district: (row.district as string) ?? null,
    rating: row.rating == null ? null : Number(row.rating),
    leadScore: Number(row.lead_score ?? 0),
    status: row.status as LeadStatus,
    recommendedService: (row.recommended_service as string) ?? null,
    source: row.source as LeadRecord["source"],
    crmCompanyId: (row.crm_company_id as string) ?? null,
    rawPayload: (row.raw_payload as Record<string, unknown>) ?? null,
    createdBy: (row.created_by as string) ?? null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapRecommendationRow(row: Record<string, unknown>): AiRecommendation {
  return {
    id: String(row.id),
    leadId: (row.lead_id as string) ?? null,
    companyName: String(row.company_name ?? ""),
    priority: row.priority as RecommendationPriority,
    recommendedSolution: String(row.recommended_solution ?? ""),
    estimatedBudgetLkr:
      row.estimated_budget_lkr == null ? null : Number(row.estimated_budget_lkr),
    confidenceScore: Number(row.confidence_score ?? 0),
    rationale: (row.rationale as string) ?? null,
    industry: (row.industry as string) ?? null,
    createdBy: (row.created_by as string) ?? null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export class ResearchJobService {
  static async list(): Promise<ResearchJob[]> {
    try {
      const remote = await LeadIntelligenceSupabaseRepository.listJobs();
      if (remote) return remote;
    } catch {
      /* fall through to memory */
    }
    return [...getLeadStore().jobs].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
    );
  }

  static async getById(id: string): Promise<ResearchJob | null> {
    const jobs = await ResearchJobService.list();
    return jobs.find((job) => job.id === id) ?? null;
  }

  static async create(input: CreateResearchJobInput): Promise<ResearchJob> {
    try {
      const remote = await LeadIntelligenceSupabaseRepository.insertJob(input);
      if (remote) return remote;
    } catch {
      /* memory */
    }

    const store = getLeadStore();
    const stamp = store.stamp();
    const job: ResearchJob = {
      id: store.createId("job"),
      name: input.name.trim(),
      status: "pending",
      priority: input.priority,
      criteria: {
        industry: input.industry.trim(),
        location: (input.location ?? "").trim(),
        country: input.country.trim() || "Sri Lanka",
        province: input.province.trim(),
        district: input.district.trim(),
        keywords: input.keywords.map((k) => k.trim()).filter(Boolean),
        minimumRating: input.minimumRating,
        maximumCompanies: input.maximumCompanies,
        businessSize: input.businessSize,
        sources: input.sources,
      },
      createdBy: input.createdBy ?? null,
      queuePosition: null,
      companiesCollected: 0,
      successCount: 0,
      failureCount: 0,
      startedAt: null,
      completedAt: null,
      durationMs: null,
      errorMessage: null,
      createdAt: stamp,
      updatedAt: stamp,
    };

    store.jobs.unshift(job);
    appendLog(job.id, `Research job "${job.name}" created.`, "info", {
      priority: job.priority,
      sources: job.criteria.sources,
    });

    await ResearchQueueService.enqueue(job.id);

    if (input.saveSearch) {
      await SavedSearchService.saveFromJob(job);
    }

    return job;
  }

  static async update(
    id: string,
    patch: UpdateResearchJobInput
  ): Promise<ResearchJob | null> {
    try {
      const remote = await LeadIntelligenceSupabaseRepository.updateJob(id, patch);
      if (remote) return remote;
    } catch {
      /* memory */
    }

    const store = getLeadStore();
    const job = store.jobs.find((item) => item.id === id);
    if (!job) return null;

    if (patch.name != null) job.name = patch.name.trim();
    if (patch.priority != null) job.priority = patch.priority;
    if (patch.status != null) job.status = patch.status;

    job.criteria = {
      ...job.criteria,
      industry: patch.industry?.trim() ?? job.criteria.industry,
      country: patch.country?.trim() ?? job.criteria.country,
      province: patch.province?.trim() ?? job.criteria.province,
      district: patch.district?.trim() ?? job.criteria.district,
      location: patch.location?.trim() ?? job.criteria.location,
      keywords: patch.keywords ?? job.criteria.keywords,
      minimumRating: patch.minimumRating ?? job.criteria.minimumRating,
      maximumCompanies: patch.maximumCompanies ?? job.criteria.maximumCompanies,
      businessSize: patch.businessSize ?? job.criteria.businessSize,
      sources: patch.sources ?? job.criteria.sources,
    };
    job.updatedAt = store.stamp();
    appendLog(id, "Research job updated.", "info");
    return job;
  }

  static async delete(id: string): Promise<boolean> {
    try {
      const remote = await LeadIntelligenceSupabaseRepository.deleteJob(id);
      if (remote != null) return remote;
    } catch {
      /* memory */
    }

    const store = getLeadStore();
    const before = store.jobs.length;
    store.jobs = store.jobs.filter((job) => job.id !== id);
    store.queue = store.queue.filter((item) => item.jobId !== id);
    store.logs = store.logs.filter((log) => log.jobId !== id);
    reindexQueue(store.queue);
    return store.jobs.length < before;
  }
}

export class ResearchQueueService {
  static async list(): Promise<ResearchQueueItem[]> {
    const store = getLeadStore();
    const jobs = store.jobs;
    return sortQueue(store.queue, jobs);
  }

  static async enqueue(jobId: string): Promise<ResearchQueueItem> {
    const store = getLeadStore();
    const job = store.jobs.find((item) => item.id === jobId);
    if (!job) throw new Error(`Cannot enqueue missing job: ${jobId}`);

    const existing = store.queue.find((item) => item.jobId === jobId);
    if (existing) return existing;

    const stamp = store.stamp();
    const item: ResearchQueueItem = {
      id: store.createId("q"),
      jobId,
      priority: job.priority,
      status: "pending",
      position: store.queue.length + 1,
      attempts: 0,
      maxAttempts: 3,
      lockedAt: null,
      createdAt: stamp,
      updatedAt: stamp,
    };

    store.queue.push(item);
    store.queue = sortQueue(store.queue, store.jobs);
    reindexQueue(store.queue);

    job.status = "pending";
    job.queuePosition = item.position;
    job.updatedAt = stamp;
    appendLog(jobId, "Job entered research queue (pending).", "info", {
      position: item.position,
    });

    return item;
  }

  static async pause(jobId: string): Promise<ResearchJob | null> {
    const store = getLeadStore();
    const queueItem = store.queue.find((item) => item.jobId === jobId);
    const job = store.jobs.find((item) => item.id === jobId);
    if (!job) return null;

    if (queueItem) {
      queueItem.status = "paused";
      queueItem.lockedAt = null;
      queueItem.updatedAt = store.stamp();
    }
    job.status = "paused";
    job.updatedAt = store.stamp();
    appendLog(jobId, "Job paused.", "warn");
    return job;
  }

  static async resume(jobId: string): Promise<ResearchJob | null> {
    const store = getLeadStore();
    const queueItem = store.queue.find((item) => item.jobId === jobId);
    const job = store.jobs.find((item) => item.id === jobId);
    if (!job) return null;

    if (queueItem) {
      queueItem.status = "pending";
      queueItem.updatedAt = store.stamp();
    } else {
      await ResearchQueueService.enqueue(jobId);
    }

    job.status = "pending";
    job.updatedAt = store.stamp();
    appendLog(jobId, "Job resumed and pending in queue.", "info");
    return job;
  }

  static async cancel(jobId: string): Promise<ResearchJob | null> {
    const store = getLeadStore();
    store.queue = store.queue.filter((item) => item.jobId !== jobId);
    reindexQueue(store.queue);
    const job = store.jobs.find((item) => item.id === jobId);
    if (!job) return null;
    job.status = "cancelled";
    job.queuePosition = null;
    job.completedAt = store.stamp();
    job.updatedAt = store.stamp();
    appendLog(jobId, "Job cancelled.", "warn");
    return job;
  }

  /**
   * Architecture worker tick — advances pending → running → completed
   * without scraping. Collectors plug in here later.
   */
  static async tickWorker(): Promise<ResearchJob | null> {
    const store = getLeadStore();
    const runningCount = store.jobs.filter((j) => j.status === "running").length;
    const maxConcurrent = 2;

    let claimed =
      store.queue.find((item) => item.status === "running") ?? null;

    if (!claimed && runningCount < maxConcurrent) {
      const ordered = sortQueue(
        store.queue.filter(
          (item) => item.status === "pending" || item.status === "waiting"
        ),
        store.jobs
      );
      claimed = ordered[0] ?? null;
      if (claimed) {
        const stamp = store.stamp();
        claimed.status = "running";
        claimed.attempts += 1;
        claimed.lockedAt = stamp;
        claimed.updatedAt = stamp;
        const job = store.jobs.find((j) => j.id === claimed!.jobId);
        if (job) {
          job.status = "running";
          job.startedAt = job.startedAt ?? stamp;
          job.queuePosition = claimed.position;
          job.updatedAt = stamp;
          appendLog(
            job.id,
            "Worker claimed job. Collectors not implemented in this sprint.",
            "info"
          );
        }
      }
    }

    if (!claimed) return null;

    const job = store.jobs.find((j) => j.id === claimed!.jobId);
    if (!job) return null;

    const stamp = store.stamp();
    const durationMs = job.startedAt
      ? Math.max(0, +new Date(stamp) - +new Date(job.startedAt))
      : 0;

    job.status = "completed";
    job.completedAt = stamp;
    job.durationMs = durationMs;
    job.companiesCollected = 0;
    job.queuePosition = null;
    job.updatedAt = stamp;

    store.queue = store.queue.filter((item) => item.jobId !== job.id);
    reindexQueue(store.queue);

    appendLog(
      job.id,
      "Job completed (architecture stub). No companies collected — collectors pending.",
      "info",
      { durationMs }
    );

    return job;
  }
}

export class LeadDatabaseService {
  static async list(): Promise<LeadRecord[]> {
    try {
      const remote = await LeadIntelligenceSupabaseRepository.listLeads();
      if (remote) return remote;
    } catch {
      /* memory */
    }
    return [...getLeadStore().leads].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
    );
  }

  /** Placeholder CRUD — ready for collectors / manual import. */
  static async create(
    input: Omit<LeadRecord, "id" | "createdAt" | "updatedAt">
  ): Promise<LeadRecord> {
    const store = getLeadStore();
    const stamp = store.stamp();
    const lead: LeadRecord = {
      ...input,
      id: store.createId("lead"),
      createdAt: stamp,
      updatedAt: stamp,
    };
    store.leads.unshift(lead);
    return lead;
  }

  static async update(
    id: string,
    patch: Partial<LeadRecord>
  ): Promise<LeadRecord | null> {
    const store = getLeadStore();
    const lead = store.leads.find((item) => item.id === id);
    if (!lead) return null;
    Object.assign(lead, patch, { updatedAt: store.stamp() });
    return lead;
  }

  static async delete(id: string): Promise<boolean> {
    const store = getLeadStore();
    const before = store.leads.length;
    store.leads = store.leads.filter((lead) => lead.id !== id);
    return store.leads.length < before;
  }
}

export class SavedSearchService {
  static async list(): Promise<SavedSearch[]> {
    return [...getLeadStore().savedSearches].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
    );
  }

  static async getById(id: string): Promise<SavedSearch | null> {
    return getLeadStore().savedSearches.find((item) => item.id === id) ?? null;
  }

  static async saveFromJob(job: ResearchJob, name?: string): Promise<SavedSearch> {
    const store = getLeadStore();
    const stamp = store.stamp();
    const saved: SavedSearch = {
      id: store.createId("save"),
      name: name?.trim() || `${job.name} (saved)`,
      criteria: {
        ...job.criteria,
        keywords: [...job.criteria.keywords],
        sources: [...job.criteria.sources],
      },
      priority: job.priority,
      createdBy: job.createdBy,
      createdAt: stamp,
      updatedAt: stamp,
    };
    store.savedSearches.unshift(saved);
    return saved;
  }

  static async delete(id: string): Promise<boolean> {
    const store = getLeadStore();
    const before = store.savedSearches.length;
    store.savedSearches = store.savedSearches.filter((item) => item.id !== id);
    return store.savedSearches.length < before;
  }
}

export class AiRecommendationService {
  static async list(): Promise<AiRecommendation[]> {
    try {
      const remote =
        await LeadIntelligenceSupabaseRepository.listRecommendations();
      if (remote && remote.length > 0) return remote;
    } catch {
      /* memory */
    }
    return [...getLeadStore().recommendations].sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a.priority] - order[b.priority];
    });
  }

  static async create(
    input: Omit<AiRecommendation, "id" | "createdAt" | "updatedAt">
  ): Promise<AiRecommendation> {
    const store = getLeadStore();
    const stamp = store.stamp();
    const rec: AiRecommendation = {
      ...input,
      id: store.createId("rec"),
      createdAt: stamp,
      updatedAt: stamp,
    };
    store.recommendations.unshift(rec);
    return rec;
  }

  static async delete(id: string): Promise<boolean> {
    const store = getLeadStore();
    const before = store.recommendations.length;
    store.recommendations = store.recommendations.filter((item) => item.id !== id);
    return store.recommendations.length < before;
  }
}

export class ResearchLogService {
  static async list(limit = 100): Promise<ResearchLog[]> {
    return getLeadStore().logs.slice(0, limit);
  }

  static async listByJob(jobId: string): Promise<ResearchLog[]> {
    return getLeadStore().logs.filter((log) => log.jobId === jobId);
  }
}

export class LeadIntelligenceMetricsService {
  static async getDashboardMetrics(): Promise<LeadIntelligenceMetrics> {
    const jobs = await ResearchJobService.list();
    const leads = await LeadDatabaseService.list();
    const recommendations = await AiRecommendationService.list();
    const queue = await ResearchQueueService.list();

    const completed = jobs.filter((j) => j.status === "completed");
    const failed = jobs.filter((j) => j.status === "failed");
    const running = jobs.filter((j) => j.status === "running");
    const pending = jobs.filter(
      (j) => j.status === "pending" || j.status === "waiting"
    );
    const cancelled = jobs.filter((j) => j.status === "cancelled");
    const finished = completed.length + failed.length;
    const successRate =
      finished === 0 ? 0 : Math.round((completed.length / finished) * 1000) / 10;
    const durations = completed
      .map((j) => j.durationMs)
      .filter((v): v is number => typeof v === "number");
    const averageResearchTimeMs =
      durations.length === 0
        ? null
        : Math.round(durations.reduce((a, b) => a + b, 0) / durations.length);

    return {
      jobsRunning: running.length,
      jobsCompleted: completed.length,
      jobsCancelled: cancelled.length,
      jobsPending: pending.length,
      jobsFailed: failed.length,
      companiesCollected: jobs.reduce((s, j) => s + j.companiesCollected, 0),
      leadsTotal: leads.length,
      recommendationsTotal: recommendations.length,
      successRate,
      averageResearchTimeMs,
      queueDepth: queue.length,
    };
  }

  static async getHistoryStatistics(): Promise<HistoryStatistics> {
    const jobs = await ResearchJobService.list();
    const completed = jobs.filter((j) => j.status === "completed");
    const durations = completed
      .map((j) => j.durationMs)
      .filter((v): v is number => typeof v === "number");

    return {
      completed: completed.length,
      running: jobs.filter((j) => j.status === "running").length,
      cancelled: jobs.filter((j) => j.status === "cancelled").length,
      failed: jobs.filter((j) => j.status === "failed").length,
      paused: jobs.filter((j) => j.status === "paused").length,
      pending: jobs.filter(
        (j) => j.status === "pending" || j.status === "waiting"
      ).length,
      totalCompanies: jobs.reduce((s, j) => s + j.companiesCollected, 0),
      averageDurationMs:
        durations.length === 0
          ? null
          : Math.round(durations.reduce((a, b) => a + b, 0) / durations.length),
    };
  }
}

export const LeadIntelligenceEngine = {
  jobs: ResearchJobService,
  queue: ResearchQueueService,
  leads: LeadDatabaseService,
  savedSearches: SavedSearchService,
  recommendations: AiRecommendationService,
  logs: ResearchLogService,
  metrics: LeadIntelligenceMetricsService,
  supabase: LeadIntelligenceSupabaseRepository,
};
