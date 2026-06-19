import { proposalBranding, standardTermsAndConditions } from "@/constants/proposal-pdf";

export interface ProposalCover {
  proposalId: string;
  proposalTitle: string;
  clientName: string;
  projectName: string;
  date: string;
  confidentialNotice: string;
}

export interface TechnicalArchitecture {
  frontend: string;
  backend: string;
  database: string;
  hosting: string;
  security: string;
}

export interface RoadmapMilestone {
  phase: string;
  milestone: string;
  outcome: string;
}

export interface TimelineRow {
  phase: string;
  task: string;
  duration: string;
  dependencies: string;
}

export interface CostRow {
  category: string;
  description: string;
  amount: string;
}

export interface DeveloperGuidelinesSection {
  folderStructure: string[];
  codingStandards: string[];
  databaseDesign: string[];
  securityGuidelines: string[];
  deploymentStrategy: string[];
}

export interface RisksAndAssumptions {
  risks: string[];
  assumptions: string[];
}

export interface ConsultantProfileSection {
  name: string;
  title: string;
  company: string;
  introduction: string;
  experience: string;
  projectEngagement: string;
  specializations: string[];
  profiles: {
    website: string;
    linkedin: string;
    facebook: string;
  };
}

export interface CompanyProfileSection {
  name: string;
  description: string;
  services: string[];
  relevantServices: string[];
  website: string;
  motto: string;
  contactEmail: string;
  contactWebsite: string;
}

export interface ProposalDocument {
  cover: ProposalCover;
  chairmansMessage: string;
  executiveSummary: string;
  projectBackground: string;
  businessObjectives: string[];
  proposedSolution: string;
  functionalRequirements: string[];
  technicalArchitecture: TechnicalArchitecture;
  developmentRoadmap: RoadmapMilestone[];
  timeline: TimelineRow[];
  totalDuration: string;
  costBreakdown: CostRow[];
  totalCost: string;
  deliverables: string[];
  developerGuidelines: DeveloperGuidelinesSection;
  risksAndAssumptions: RisksAndAssumptions;
  maintenanceAndSupport: string[];
  termsAndConditions: string[];
  aboutConsultant: ConsultantProfileSection;
  aboutCompany: CompanyProfileSection;
}

export type ExportFormat = "pdf" | "docx";

export function getProposalExportFilename(format: ExportFormat): string {
  const date = new Date().toISOString().slice(0, 10);
  const extension = format === "pdf" ? "pdf" : "docx";
  return `ClientScope-Proposal-${date}.${extension}`;
}

export function getProposalBranding() {
  return proposalBranding;
}

export function getStandardTerms(): string[] {
  return [...standardTermsAndConditions];
}
