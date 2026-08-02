/** ClientScope AI — Research Center domain models (architecture phase). */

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

export const RESEARCH_LOG_LEVELS = ["info", "warn", "error", "debug"] as const;
export type ResearchLogLevel = (typeof RESEARCH_LOG_LEVELS)[number];

export interface ResearchSource {
  id: string;
  key: ResearchSourceKey;
  name: string;
  description: string;
  enabled: boolean;
  /** Architecture flag — collectors not implemented in this phase. */
  collectorReady: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchJobCriteria {
  industry: string;
  location: string;
  country: string;
  province: string;
  district: string;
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

export interface ResearchResult {
  id: string;
  jobId: string;
  companyName: string;
  industry: string | null;
  location: string | null;
  country: string | null;
  province: string | null;
  district: string | null;
  rating: number | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  source: ResearchSourceKey;
  /** Future CRM handoff — null until CRM sync is implemented. */
  crmCompanyId: string | null;
  rawPayload: Record<string, unknown> | null;
  createdAt: string;
}

export interface ResearchQueueItem {
  id: string;
  jobId: string;
  priority: ResearchPriority;
  status: Extract<ResearchJobStatus, "pending" | "waiting" | "running" | "paused">;
  position: number;
  attempts: number;
  maxAttempts: number;
  lockedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchLog {
  id: string;
  jobId: string;
  level: ResearchLogLevel;
  message: string;
  context: Record<string, unknown> | null;
  createdAt: string;
}

export interface SavedSearch {
  id: string;
  name: string;
  criteria: ResearchJobCriteria;
  priority: ResearchPriority;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchSettings {
  defaultMaxCompanies: number;
  defaultPriority: ResearchPriority;
  defaultSources: ResearchSourceKey[];
  maxConcurrentJobs: number;
  autoPauseOnFailure: boolean;
  notifyOnComplete: boolean;
  updatedAt: string;
}

export interface ResearchDashboardMetrics {
  jobsRunning: number;
  jobsCompleted: number;
  jobsPending: number;
  jobsFailed: number;
  companiesCollected: number;
  successRate: number;
  averageResearchTimeMs: number | null;
  queueDepth: number;
}

export interface CreateResearchJobInput {
  name: string;
  industry: string;
  location: string;
  country: string;
  province: string;
  district: string;
  minimumRating: number;
  maximumCompanies: number;
  priority: ResearchPriority;
  businessSize: BusinessSize;
  sources: ResearchSourceKey[];
  createdBy?: string | null;
}

export type ResearchWorkflowStep =
  | "created"
  | "queued"
  | "waiting"
  | "running"
  | "completed"
  | "stored"
  | "crm";
