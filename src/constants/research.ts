import type {
  BusinessSize,
  ResearchJobStatus,
  ResearchPriority,
  ResearchSource,
  ResearchSourceKey,
  ResearchWorkflowStep,
} from "@/types/research";

export const RESEARCH_STATUS_LABELS: Record<ResearchJobStatus, string> = {
  pending: "Pending",
  waiting: "Waiting",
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
  company_website: "Company Website",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  business_directories: "Business Directories",
};

export const RESEARCH_WORKFLOW_STEPS: {
  key: ResearchWorkflowStep;
  label: string;
  description: string;
}[] = [
  { key: "created", label: "Create Job", description: "User defines research criteria" },
  { key: "queued", label: "Queue", description: "Job enters research queue" },
  { key: "waiting", label: "Waiting", description: "Awaiting available worker slot" },
  { key: "running", label: "Running", description: "Collectors execute (future)" },
  { key: "completed", label: "Completed", description: "Job finished successfully" },
  { key: "stored", label: "Companies Stored", description: "Results persist to lead DB" },
  { key: "crm", label: "CRM", description: "Qualified leads sync to CRM" },
];

export const DEFAULT_RESEARCH_SOURCES: Omit<
  ResearchSource,
  "id" | "createdAt" | "updatedAt"
>[] = [
  {
    key: "google_maps",
    name: "Google Maps",
    description: "Local business discovery by industry and geography.",
    enabled: true,
    collectorReady: false,
  },
  {
    key: "company_website",
    name: "Company Website",
    description: "Public site enrichment for contact and stack signals.",
    enabled: true,
    collectorReady: false,
  },
  {
    key: "facebook",
    name: "Facebook",
    description: "Social presence and engagement signals.",
    enabled: true,
    collectorReady: false,
  },
  {
    key: "linkedin",
    name: "LinkedIn",
    description: "Company pages and hiring/growth signals.",
    enabled: true,
    collectorReady: false,
  },
  {
    key: "instagram",
    name: "Instagram",
    description: "Brand activity and audience signals.",
    enabled: false,
    collectorReady: false,
  },
  {
    key: "business_directories",
    name: "Business Directories",
    description: "Directory listings and category directories.",
    enabled: true,
    collectorReady: false,
  },
];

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

export const researchNavItems = [
  { href: "/app/research", label: "Research Dashboard", icon: "research" as const },
  { href: "/app/research/jobs", label: "Research Jobs", icon: "jobs" as const },
  { href: "/app/research/jobs/new", label: "Create Job", icon: "plus" as const },
  { href: "/app/research/queue", label: "Research Queue", icon: "queue" as const },
  { href: "/app/research/monitor", label: "Job Monitor", icon: "monitor" as const },
  { href: "/app/research/leads", label: "Lead Database", icon: "leads" as const },
  { href: "/app/research/history", label: "Research History", icon: "history" as const },
  { href: "/app/research/saved", label: "Saved Searches", icon: "saved" as const },
  { href: "/app/research/sources", label: "Research Sources", icon: "sources" as const },
  { href: "/app/research/settings", label: "Research Settings", icon: "settings" as const },
] as const;
