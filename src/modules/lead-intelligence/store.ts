import { DEFAULT_JOB_SOURCES } from "@/constants/lead-intelligence";
import type {
  AiRecommendation,
  LeadRecord,
  ResearchJob,
  ResearchLog,
  ResearchQueueItem,
  SavedSearch,
} from "@/types/lead-intelligence";

function now() {
  return new Date().toISOString();
}

function id(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

const stamp = now();

const seedRecommendations: AiRecommendation[] = [
  {
    id: id("rec"),
    leadId: null,
    companyName: "Lanka Hospitality Group",
    priority: "high",
    recommendedSolution: "Custom Booking Engine + CRM Integration",
    estimatedBudgetLkr: 4500000,
    confidenceScore: 86,
    rationale:
      "Multi-property chain with outdated reservation stack — strong fit for 360 Technologies digital transformation.",
    industry: "Hospitality",
    createdBy: null,
    createdAt: stamp,
    updatedAt: stamp,
  },
  {
    id: id("rec"),
    leadId: null,
    companyName: "Ceylon Logistics Partners",
    priority: "medium",
    recommendedSolution: "Fleet Tracking Portal + WhatsApp Notifications",
    estimatedBudgetLkr: 2800000,
    confidenceScore: 72,
    rationale: "Regional logistics operator expanding last-mile coverage.",
    industry: "Logistics",
    createdBy: null,
    createdAt: stamp,
    updatedAt: stamp,
  },
  {
    id: id("rec"),
    leadId: null,
    companyName: "Island Retail Collective",
    priority: "low",
    recommendedSolution: "E-commerce Storefront + Inventory Sync",
    estimatedBudgetLkr: 1200000,
    confidenceScore: 58,
    rationale: "Early digital presence; nurture with a phased MVP proposal.",
    industry: "Retail",
    createdBy: null,
    createdAt: stamp,
    updatedAt: stamp,
  },
];

/**
 * In-memory fallback store for Lead Intelligence.
 * Used when Supabase tables are unavailable (architecture phase).
 */
class LeadIntelligenceStore {
  jobs: ResearchJob[] = [];
  queue: ResearchQueueItem[] = [];
  leads: LeadRecord[] = [];
  savedSearches: SavedSearch[] = [];
  recommendations: AiRecommendation[] = seedRecommendations;
  logs: ResearchLog[] = [];
  defaultSources = [...DEFAULT_JOB_SOURCES];

  createId(prefix: string) {
    return id(prefix);
  }

  stamp() {
    return now();
  }
}

const globalKey = "__clientscope_lead_intelligence_store__";

export function getLeadStore(): LeadIntelligenceStore {
  const g = globalThis as typeof globalThis & {
    [globalKey]?: LeadIntelligenceStore;
  };
  if (!g[globalKey]) {
    g[globalKey] = new LeadIntelligenceStore();
  }
  return g[globalKey];
}
