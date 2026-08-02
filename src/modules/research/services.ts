import { getResearchStore } from "@/modules/research/store";
import type {
  CreateResearchJobInput,
  ResearchDashboardMetrics,
  ResearchJob,
  ResearchJobStatus,
  ResearchLog,
  ResearchPriority,
  ResearchQueueItem,
  ResearchResult,
  ResearchSettings,
  ResearchSource,
  ResearchSourceKey,
  SavedSearch,
} from "@/types/research";

const PRIORITY_WEIGHT: Record<ResearchPriority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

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
  queue.forEach((item, index) => {
    item.position = index + 1;
    item.updatedAt = getResearchStore().stamp();
  });
}

function appendLog(
  jobId: string,
  message: string,
  level: ResearchLog["level"] = "info",
  context: Record<string, unknown> | null = null
) {
  const store = getResearchStore();
  store.logs.unshift({
    id: store.createId("log"),
    jobId,
    level,
    message,
    context,
    createdAt: store.stamp(),
  });
}

export class ResearchJobService {
  static list(): ResearchJob[] {
    return [...getResearchStore().jobs].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
    );
  }

  static getById(id: string): ResearchJob | null {
    return getResearchStore().jobs.find((job) => job.id === id) ?? null;
  }

  static create(input: CreateResearchJobInput): ResearchJob {
    const store = getResearchStore();
    const stamp = store.stamp();
    const job: ResearchJob = {
      id: store.createId("job"),
      name: input.name.trim(),
      status: "pending",
      priority: input.priority,
      criteria: {
        industry: input.industry.trim(),
        location: input.location.trim(),
        country: input.country.trim(),
        province: input.province.trim(),
        district: input.district.trim(),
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

    ResearchQueueService.enqueue(job.id);
    return job;
  }

  static updateStatus(
    jobId: string,
    status: ResearchJobStatus,
    patch: Partial<ResearchJob> = {}
  ): ResearchJob | null {
    const store = getResearchStore();
    const job = store.jobs.find((item) => item.id === jobId);
    if (!job) return null;

    job.status = status;
    job.updatedAt = store.stamp();
    Object.assign(job, patch);
    appendLog(jobId, `Status changed to ${status}.`, "info");
    return job;
  }
}

export class ResearchQueueService {
  static list(): ResearchQueueItem[] {
    const store = getResearchStore();
    return sortQueue(store.queue, store.jobs);
  }

  static enqueue(jobId: string): ResearchQueueItem {
    const store = getResearchStore();
    const job = ResearchJobService.getById(jobId);
    if (!job) {
      throw new Error(`Cannot enqueue missing job: ${jobId}`);
    }

    const existing = store.queue.find((item) => item.jobId === jobId);
    if (existing) return existing;

    const stamp = store.stamp();
    const item: ResearchQueueItem = {
      id: store.createId("q"),
      jobId,
      priority: job.priority,
      status: "waiting",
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

    job.status = "waiting";
    job.queuePosition = item.position;
    job.updatedAt = stamp;

    appendLog(jobId, "Job entered research queue (waiting).", "info", {
      position: item.position,
    });

    return item;
  }

  static dequeueNext(): ResearchQueueItem | null {
    const store = getResearchStore();
    const running = store.jobs.filter((job) => job.status === "running").length;
    if (running >= store.settings.maxConcurrentJobs) {
      return null;
    }

    const ordered = sortQueue(
      store.queue.filter((item) => item.status === "waiting" || item.status === "pending"),
      store.jobs
    );
    const next = ordered[0];
    if (!next) return null;

    const stamp = store.stamp();
    next.status = "running";
    next.attempts += 1;
    next.lockedAt = stamp;
    next.updatedAt = stamp;

    const job = ResearchJobService.getById(next.jobId);
    if (job) {
      job.status = "running";
      job.startedAt = job.startedAt ?? stamp;
      job.queuePosition = next.position;
      job.updatedAt = stamp;
      appendLog(job.id, "Worker claimed job. Collectors not implemented in this phase.", "info");
    }

    return next;
  }

  /**
   * Architecture worker tick — advances running jobs to completed
   * without scraping. Collectors plug in here later.
   */
  static tickWorker(): ResearchJob | null {
    const store = getResearchStore();
    let claimed = ResearchQueueService.dequeueNext();

    if (!claimed) {
      claimed =
        store.queue.find((item) => item.status === "running") ?? null;
    }

    if (!claimed) return null;

    const job = ResearchJobService.getById(claimed.jobId);
    if (!job) return null;

    // Complete without collecting companies (architecture phase).
    const stamp = store.stamp();
    const durationMs = job.startedAt
      ? Math.max(0, +new Date(stamp) - +new Date(job.startedAt))
      : 0;

    job.status = "completed";
    job.completedAt = stamp;
    job.durationMs = durationMs;
    job.companiesCollected = 0;
    job.successCount = 0;
    job.failureCount = 0;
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

  static pause(jobId: string): ResearchJob | null {
    const store = getResearchStore();
    const queueItem = store.queue.find((item) => item.jobId === jobId);
    const job = ResearchJobService.getById(jobId);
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

  static resume(jobId: string): ResearchJob | null {
    const store = getResearchStore();
    const queueItem = store.queue.find((item) => item.jobId === jobId);
    const job = ResearchJobService.getById(jobId);
    if (!job) return null;

    if (queueItem) {
      queueItem.status = "waiting";
      queueItem.updatedAt = store.stamp();
    } else {
      ResearchQueueService.enqueue(jobId);
    }

    job.status = "waiting";
    job.updatedAt = store.stamp();
    appendLog(jobId, "Job resumed and waiting in queue.", "info");
    return job;
  }

  static cancel(jobId: string): ResearchJob | null {
    const store = getResearchStore();
    store.queue = store.queue.filter((item) => item.jobId !== jobId);
    reindexQueue(store.queue);

    const job = ResearchJobService.updateStatus(jobId, "cancelled", {
      queuePosition: null,
      completedAt: store.stamp(),
    });
    if (job) appendLog(jobId, "Job cancelled.", "warn");
    return job;
  }
}

export class ResearchResultService {
  static list(): ResearchResult[] {
    return [...getResearchStore().results].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
    );
  }

  static listByJob(jobId: string): ResearchResult[] {
    return ResearchResultService.list().filter((item) => item.jobId === jobId);
  }
}

export class ResearchLogService {
  static list(limit = 100): ResearchLog[] {
    return getResearchStore().logs.slice(0, limit);
  }

  static listByJob(jobId: string): ResearchLog[] {
    return getResearchStore().logs.filter((log) => log.jobId === jobId);
  }
}

export class ResearchSourceService {
  static list(): ResearchSource[] {
    return [...getResearchStore().sources];
  }

  static toggle(key: ResearchSourceKey, enabled: boolean): ResearchSource | null {
    const store = getResearchStore();
    const source = store.sources.find((item) => item.key === key);
    if (!source) return null;
    source.enabled = enabled;
    source.updatedAt = store.stamp();
    return source;
  }
}

export class SavedSearchService {
  static list(): SavedSearch[] {
    return [...getResearchStore().savedSearches].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
    );
  }

  static getById(id: string): SavedSearch | null {
    return getResearchStore().savedSearches.find((item) => item.id === id) ?? null;
  }

  static saveFromJob(job: ResearchJob, name?: string): SavedSearch {
    const store = getResearchStore();
    const stamp = store.stamp();
    const saved: SavedSearch = {
      id: store.createId("save"),
      name: name?.trim() || `${job.name} (saved)`,
      criteria: { ...job.criteria, sources: [...job.criteria.sources] },
      priority: job.priority,
      createdAt: stamp,
      updatedAt: stamp,
    };
    store.savedSearches.unshift(saved);
    return saved;
  }
}

export class ResearchSettingsService {
  static get(): ResearchSettings {
    return { ...getResearchStore().settings };
  }

  static update(patch: Partial<ResearchSettings>): ResearchSettings {
    const store = getResearchStore();
    store.settings = {
      ...store.settings,
      ...patch,
      updatedAt: store.stamp(),
    };
    return ResearchSettingsService.get();
  }
}

export class ResearchMetricsService {
  static getDashboardMetrics(): ResearchDashboardMetrics {
    const jobs = ResearchJobService.list();
    const completed = jobs.filter((job) => job.status === "completed");
    const failed = jobs.filter((job) => job.status === "failed");
    const running = jobs.filter((job) => job.status === "running");
    const pending = jobs.filter(
      (job) => job.status === "pending" || job.status === "waiting"
    );
    const companiesCollected = jobs.reduce(
      (sum, job) => sum + job.companiesCollected,
      0
    );
    const finished = completed.length + failed.length;
    const successRate =
      finished === 0 ? 0 : Math.round((completed.length / finished) * 1000) / 10;
    const durations = completed
      .map((job) => job.durationMs)
      .filter((value): value is number => typeof value === "number");
    const averageResearchTimeMs =
      durations.length === 0
        ? null
        : Math.round(durations.reduce((a, b) => a + b, 0) / durations.length);

    return {
      jobsRunning: running.length,
      jobsCompleted: completed.length,
      jobsPending: pending.length,
      jobsFailed: failed.length,
      companiesCollected,
      successRate,
      averageResearchTimeMs,
      queueDepth: ResearchQueueService.list().length,
    };
  }
}

export const ResearchEngine = {
  jobs: ResearchJobService,
  queue: ResearchQueueService,
  results: ResearchResultService,
  logs: ResearchLogService,
  sources: ResearchSourceService,
  savedSearches: SavedSearchService,
  settings: ResearchSettingsService,
  metrics: ResearchMetricsService,
};
