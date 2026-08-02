import { DEFAULT_RESEARCH_SOURCES } from "@/constants/research";
import type {
  ResearchJob,
  ResearchLog,
  ResearchQueueItem,
  ResearchResult,
  ResearchSettings,
  ResearchSource,
  SavedSearch,
} from "@/types/research";

function now() {
  return new Date().toISOString();
}

function id(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

const timestamp = now();

const seedSources: ResearchSource[] = DEFAULT_RESEARCH_SOURCES.map((source) => ({
  ...source,
  id: id("src"),
  createdAt: timestamp,
  updatedAt: timestamp,
}));

/**
 * In-memory research store.
 * Swap this module for Prisma/Supabase adapters later without rewriting services.
 */
class ResearchStore {
  jobs: ResearchJob[] = [];
  results: ResearchResult[] = [];
  queue: ResearchQueueItem[] = [];
  logs: ResearchLog[] = [];
  sources: ResearchSource[] = seedSources;
  savedSearches: SavedSearch[] = [];
  settings: ResearchSettings = {
    defaultMaxCompanies: 50,
    defaultPriority: "medium",
    defaultSources: ["google_maps", "company_website", "linkedin", "business_directories"],
    maxConcurrentJobs: 2,
    autoPauseOnFailure: true,
    notifyOnComplete: true,
    updatedAt: timestamp,
  };

  createId(prefix: string) {
    return id(prefix);
  }

  stamp() {
    return now();
  }
}

const globalKey = "__clientscope_research_store__";

export function getResearchStore(): ResearchStore {
  const g = globalThis as typeof globalThis & {
    [globalKey]?: ResearchStore;
  };
  if (!g[globalKey]) {
    g[globalKey] = new ResearchStore();
  }
  return g[globalKey];
}
