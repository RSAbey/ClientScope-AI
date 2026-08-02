/** ClientScope AI — Lead Intelligence Center domain models (Sprint 02). */

export const RESEARCH_JOB_STATUSES = [
  "pending",
  "waiting",
  "running",
  "paused",
  "completed",
  "cancelled",
  "failed",
] as const;
export type ResearchJobStatus = (typeof RESEARCH_JOB_STATUSES)[number];

export const QUEUE_DISPLAY_STATUSES = [
  "pending",
  "running",
  "paused",
  "completed",
  "cancelled",
  "failed",
] as const;

export const RESEARCH_PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export type ResearchPriority = (typeof RESEARCH_PRIORITIES)[number];

export const BUSINESS_SIZES = [
  "startup",
  "smb",
  "mid_market",
  "enterprise",
  "any",
] as const;
export type BusinessSize = (typeof BUSINESS_SIZES)[number];

export const RESEARCH_SOURCE_KEYS = [
  "google_maps",
  "company_website",
  "facebook",
  "linkedin",
  "instagram",
  "business_directories",
] as const;
export type ResearchSourceKey = (typeof RESEARCH_SOURCE_KEYS)[number];

export const LEAD_STATUSES = [
  "new",
  "qualified",
  "contacted",
  "nurturing",
  "converted",
  "disqualified",
  "archived",
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const RECOMMENDATION_PRIORITIES = ["high", "medium", "low"] as const;
export type RecommendationPriority = (typeof RECOMMENDATION_PRIORITIES)[number];

export interface ResearchJobCriteria {
  industry: string;
  location: string;
  country: string;
  province: string;
  district: string;
  keywords: string[];
  minimumRating: number;
  maximumCompanies: number;
  businessSize: BusinessSize;
  sources: ResearchSourceKey[];
}

export interface ResearchJob {
  id: string;
  name: string;
  status: ResearchJobStatus;
  priority: ResearchPriority;
  criteria: ResearchJobCriteria;
  createdBy: string | null;
  queuePosition: number | null;
  companiesCollected: number;
  successCount: number;
  failureCount: number;
  startedAt: string | null;
  completedAt: string | null;
  durationMs: number | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchQueueItem {
  id: string;
  jobId: string;
  priority: ResearchPriority;
  status: ResearchJobStatus;
  position: number;
  attempts: number;
  maxAttempts: number;
  lockedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Lead Database row — companies collected before CRM sync. */
export interface LeadRecord {
  id: string;
  jobId: string | null;
  companyName: string;
  industry: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  location: string | null;
  country: string | null;
  province: string | null;
  district: string | null;
  rating: number | null;
  leadScore: number;
  status: LeadStatus;
  recommendedService: string | null;
  source: ResearchSourceKey;
  crmCompanyId: string | null;
  rawPayload: Record<string, unknown> | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SavedSearch {
  id: string;
  name: string;
  criteria: ResearchJobCriteria;
  priority: ResearchPriority;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AiRecommendation {
  id: string;
  leadId: string | null;
  companyName: string;
  priority: RecommendationPriority;
  recommendedSolution: string;
  estimatedBudgetLkr: number | null;
  confidenceScore: number;
  rationale: string | null;
  industry: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchLog {
  id: string;
  jobId: string;
  level: "info" | "warn" | "error" | "debug";
  message: string;
  context: Record<string, unknown> | null;
  createdAt: string;
}

export interface CreateResearchJobInput {
  name: string;
  industry: string;
  country: string;
  province: string;
  district: string;
  location?: string;
  keywords: string[];
  minimumRating: number;
  maximumCompanies: number;
  businessSize: BusinessSize;
  priority: ResearchPriority;
  sources: ResearchSourceKey[];
  createdBy?: string | null;
  saveSearch?: boolean;
}

export type UpdateResearchJobInput = Partial<CreateResearchJobInput> & {
  status?: ResearchJobStatus;
};

export interface LeadIntelligenceMetrics {
  jobsRunning: number;
  jobsCompleted: number;
  jobsCancelled: number;
  jobsPending: number;
  jobsFailed: number;
  companiesCollected: number;
  leadsTotal: number;
  recommendationsTotal: number;
  successRate: number;
  averageResearchTimeMs: number | null;
  queueDepth: number;
}

export interface HistoryStatistics {
  completed: number;
  running: number;
  cancelled: number;
  failed: number;
  paused: number;
  pending: number;
  totalCompanies: number;
  averageDurationMs: number | null;
}
