import type {
  BusinessSize,
  LeadStatus,
  RecommendationPriority,
  ResearchJobStatus,
  ResearchPriority,
  ResearchSourceKey,
} from "@/types/lead-intelligence";

export const RESEARCH_STATUS_LABELS: Record<ResearchJobStatus, string> = {
  pending: "Pending",
  waiting: "Pending",
  running: "Running",
  paused: "Paused",
  completed: "Completed",
  cancelled: "Cancelled",
  failed: "Failed",
};

export const RESEARCH_PRIORITY_LABELS: Record<ResearchPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export const BUSINESS_SIZE_LABELS: Record<BusinessSize, string> = {
  startup: "Startup",
  smb: "SMB",
  mid_market: "Mid-Market",
  enterprise: "Enterprise",
  any: "Any Size",
};

export const RESEARCH_SOURCE_LABELS: Record<ResearchSourceKey, string> = {
  google_maps: "Google Maps",
  company_website: "Company Websites",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  business_directories: "Business Directories",
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  qualified: "Qualified",
  contacted: "Contacted",
  nurturing: "Nurturing",
  converted: "Converted",
  disqualified: "Disqualified",
  archived: "Archived",
};

export const RECOMMENDATION_PRIORITY_LABELS: Record<
  RecommendationPriority,
  string
> = {
  high: "High Priority",
  medium: "Medium Priority",
  low: "Low Priority",
};

export const SRI_LANKA_PROVINCES = [
  "Western",
  "Central",
  "Southern",
  "Northern",
  "Eastern",
  "North Western",
  "North Central",
  "Uva",
  "Sabaragamuwa",
] as const;

export const DEFAULT_JOB_SOURCES: ResearchSourceKey[] = [
  "google_maps",
  "company_website",
  "linkedin",
  "business_directories",
];
