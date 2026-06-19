import { getStandardTerms } from "@/types/proposal-document";
import type {
  CompanyProfileSection,
  ConsultantProfileSection,
  CostRow,
  DeveloperGuidelinesSection,
  ProposalCover,
  ProposalDocument,
  RisksAndAssumptions,
  RoadmapMilestone,
  TechnicalArchitecture,
  TimelineRow,
} from "@/types/proposal-document";
import type { GeminiProposal } from "@/types/proposal";
import { generateDeveloperGuidelines } from "@/lib/developer-guidelines";
import { generateWorkSchedule } from "@/lib/work-schedule";
import { consultantProfile, companyProfile } from "@/constants/consultant-profile";
import { proposalBranding } from "@/constants/proposal-pdf";

export interface BuildProposalDocumentInput {
  proposal: GeminiProposal;
  requirements: string;
}

function generateProposalId(): string {
  const date = new Date();
  const datePart = date.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `360T-${datePart}-${suffix}`;
}

function formatDisplayDate(): string {
  return new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function extractClientName(requirements: string, summary: string): string {
  const patterns = [
    /client(?:\s+name)?[:\s]+([^\n,.]+)/i,
    /for(?:\s+client)?[:\s]+([^\n,.]+)/i,
    /company[:\s]+([^\n,.]+)/i,
    /organization[:\s]+([^\n,.]+)/i,
  ];

  for (const pattern of patterns) {
    const match = requirements.match(pattern);
    if (match?.[1]?.trim()) {
      return match[1].trim().slice(0, 80);
    }
  }

  const summaryMatch = summary.match(
    /(?:for|client|company)\s+([A-Z][A-Za-z0-9\s&.-]{2,40})/
  );
  return summaryMatch?.[1]?.trim() ?? "The Client Organisation";
}

function extractProjectName(requirements: string, summary: string): string {
  const titled = requirements.match(
    /(?:project|build|develop|create)[:\s]+([^\n.]{5,100})/i
  );
  if (titled?.[1]?.trim()) {
    return titled[1].trim();
  }

  const firstLine = requirements.split(/\n/)[0]?.trim();
  if (firstLine && firstLine.length >= 10 && firstLine.length <= 120) {
    return firstLine;
  }

  const summarySentence = summary.split(/[.!?]/)[0]?.trim();
  return summarySentence?.slice(0, 120) ?? "Custom Software Development Project";
}

function buildChairmansMessage(
  clientName: string,
  projectName: string,
  summary: string
): string {
  return `Dear ${clientName},

On behalf of ${proposalBranding.companyName}, I am pleased to present this proposal for ${projectName}.

${summary} At 360 Technologies, we combine engineering excellence with a deep understanding of business outcomes to deliver software that is secure, scalable, and ready for real-world use.

Our team has structured this document to give you full visibility into scope, architecture, delivery milestones, investment, and ongoing support. We are confident that the approach outlined here will accelerate your time-to-market while maintaining the quality standards your stakeholders expect.

We look forward to partnering with you on this initiative.

Yours sincerely,

Chairman
${proposalBranding.companyName}`;
}

function buildBusinessObjectives(
  features: string[],
  summary: string
): string[] {
  const fromFeatures = features.slice(0, 5).map(
    (feature) =>
      `Enable ${feature.charAt(0).toLowerCase()}${feature.slice(1)} to support operational efficiency and user satisfaction.`
  );

  const strategic = [
    `Deliver a production-ready solution aligned with the stated vision: ${summary.split(".")[0]}.`,
    "Reduce manual effort through automated workflows and integrated digital touchpoints.",
    "Establish a scalable technical foundation that supports future feature expansion.",
    "Provide measurable ROI through faster delivery cycles and maintainable architecture.",
  ];

  return [...fromFeatures, ...strategic].slice(0, 8);
}

function buildProposedSolution(
  proposal: GeminiProposal,
  projectName: string
): string {
  return `${proposalBranding.companyName} proposes a structured delivery of ${projectName} using modern engineering practices. ${proposal.summary} The solution will be implemented using the recommended stack (${proposal.stack.replace(/\n/g, "; ")}), with clear module boundaries, automated quality gates, and a phased rollout plan designed to minimise delivery risk.`;
}

function parseStackArchitecture(stack: string): TechnicalArchitecture {
  const lines = stack.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  const find = (keywords: string[], fallback: string): string => {
    const match = lines.find((line) =>
      keywords.some((keyword) => line.toLowerCase().includes(keyword))
    );
    return match ?? fallback;
  };

  return {
    frontend: find(
      ["frontend", "react", "next", "mobile", "ui"],
      lines[0] ?? "Modern component-based frontend aligned to project UX requirements."
    ),
    backend: find(
      ["backend", "api", "server", "node"],
      "Secure API layer with validated endpoints and business logic separation."
    ),
    database: find(
      ["database", "postgres", "mongo", "sql", "supabase", "prisma"],
      "Relational/document datastore selected based on data consistency requirements."
    ),
    hosting: find(
      ["hosting", "vercel", "aws", "cloud", "deploy"],
      "Cloud-native hosting with staging and production environment separation."
    ),
    security: find(
      ["auth", "security", "encryption", "oauth", "jwt"],
      "Role-based access control, encrypted transport, and secure credential management."
    ),
  };
}

function buildRoadmap(schedulePhases: string[]): RoadmapMilestone[] {
  return schedulePhases.map((phase, index) => ({
    phase,
    milestone: `M${index + 1}: ${phase.replace(/^Phase \d+:\s*/i, "")} complete`,
    outcome: `Signed-off deliverables for ${phase.toLowerCase()} with stakeholder approval.`,
  }));
}

function parseAmount(value: string): number {
  const match = value.replace(/,/g, "").match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

function formatLkr(amount: number): string {
  return `LKR ${amount.toLocaleString("en-LK")}`;
}

function buildCostBreakdown(proposal: GeminiProposal): {
  rows: CostRow[];
  total: string;
} {
  const lines = proposal.cost.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  let totalAmount = 0;
  const totalLine = lines.find((line) => /total/i.test(line));

  if (totalLine) {
    totalAmount = parseAmount(totalLine);
  }

  for (const line of lines) {
    if (!totalLine && /lkr|\d/.test(line)) {
      totalAmount = Math.max(totalAmount, parseAmount(line));
    }
  }

  if (totalAmount === 0) {
    totalAmount = 850_000;
  }

  const architecture = parseStackArchitecture(proposal.stack);
  const frontendTech =
    architecture.frontend.split(":")[1]?.trim() ?? "the selected frontend stack";

  const allocations: Omit<CostRow, "amount">[] = [
    {
      category: "UI/UX",
      description: `User research, wireframes, visual design, and interactive prototypes for ${proposal.features.length} core feature areas.`,
    },
    {
      category: "Frontend",
      description: `Implementation of responsive interfaces and client-side logic using ${frontendTech}.`,
    },
    {
      category: "Backend",
      description: `API development, authentication, integrations, and server-side business rules supporting ${proposal.features.slice(0, 3).join(", ")}.`,
    },
    {
      category: "Database",
      description: "Schema design, migrations, indexing strategy, and data integrity controls.",
    },
    {
      category: "Testing",
      description: "Functional, regression, and UAT support with defect triage and resolution.",
    },
    {
      category: "Deployment",
      description: "Environment setup, CI/CD pipeline configuration, production release, and smoke testing.",
    },
    {
      category: "Maintenance",
      description: "Post-launch warranty, monitoring setup, and knowledge transfer for internal teams.",
    },
  ];

  const weights = [0.12, 0.28, 0.25, 0.1, 0.1, 0.08, 0.07];
  const rows: CostRow[] = allocations.map((row, index) => ({
    ...row,
    amount: formatLkr(Math.round(totalAmount * weights[index])),
  }));

  const computedTotal = rows.reduce((sum, row) => sum + parseAmount(row.amount), 0);
  const total =
    totalLine?.match(/LKR[^,\n]+/i)?.[0] ??
    (totalLine?.match(/[\d,]+/)?.[0]
      ? formatLkr(parseAmount(totalLine))
      : formatLkr(computedTotal));

  return { rows, total };
}

function buildDeliverables(features: string[]): string[] {
  return [
    ...features.map((feature) => `Fully tested module: ${feature}`),
    "Technical architecture and API documentation",
    "Source code repository with branching strategy",
    "Deployment runbook and environment configuration",
    "User acceptance test scripts and sign-off checklist",
    "30-day post-launch warranty support",
  ];
}

function toPlainFolderStructure(lines: string[]): string[] {
  return lines.map((line) =>
    line
      .replace(/[|`\u2500-\u257F\u2550-\u256F]/g, "")
      .replace(/\u251C|\u2514|\u2502/g, "  ")
      .replace(/#/g, "")
      .trim()
  );
}

function mapDeveloperGuidelines(
  guidelines: ReturnType<typeof generateDeveloperGuidelines>
): DeveloperGuidelinesSection {
  return {
    folderStructure: toPlainFolderStructure(guidelines.folderStructure),
    codingStandards: guidelines.codingStandards,
    databaseDesign: guidelines.databaseDesign,
    securityGuidelines: guidelines.securityGuidelines,
    deploymentStrategy: guidelines.deploymentStrategy,
  };
}

function buildRisksAndAssumptions(
  proposal: GeminiProposal,
  requirements: string
): RisksAndAssumptions {
  const hasIntegrations = /api|payment|stripe|third.party|integration/i.test(
    `${requirements} ${proposal.stack}`
  );
  const hasAuth = /auth|login|user|role/i.test(`${requirements} ${proposal.features.join(" ")}`);

  const risks = [
    "Scope expansion beyond agreed requirements may affect timeline and cost.",
    "Third-party API changes or downtime could delay integration milestones.",
    "Delayed client feedback during review cycles may shift delivery dates.",
  ];

  if (hasIntegrations) {
    risks.push(
      "External service dependencies require early credential provisioning and sandbox access."
    );
  }

  if (hasAuth) {
    risks.push(
      "Security compliance requirements discovered late in the project may require design adjustments."
    );
  }

  const assumptions = [
    "Client will assign a dedicated point of contact for approvals and clarifications.",
    "All required content, branding assets, and access credentials will be provided within five business days of kickoff.",
    `Delivery timeline of ${proposal.timeline.split("\n")[0] ?? "the agreed schedule"} assumes prompt stakeholder sign-offs.`,
    "Hosting and third-party subscription costs are borne by the client unless explicitly included in pricing.",
  ];

  return { risks, assumptions };
}

function buildMaintenanceSupport(proposal: GeminiProposal): string[] {
  const hostingLabel =
    parseStackArchitecture(proposal.stack).hosting.split(":")[0] ?? "cloud";

  return [
    "30-day warranty period covering defect fixes for delivered scope at no additional charge.",
    "Optional monthly maintenance retainer for enhancements, monitoring, and dependency updates.",
    "SLA-based support tiers available: Standard (48h response), Priority (24h), Critical (4h).",
    `Recommended stack support plan for ${hostingLabel} infrastructure monitoring and backup verification.`,
    "Quarterly health checks covering performance, security patches, and dependency audits.",
  ];
}

function buildTimelineRows(
  schedule: ReturnType<typeof generateWorkSchedule>
): TimelineRow[] {
  return schedule.rows.map((row) => ({
    phase: row.phase,
    task: row.tasks.join("; "),
    duration: row.estimatedDuration,
    dependencies: row.dependencies,
  }));
}

function deriveRelevantServices(proposal: GeminiProposal): string[] {
  const haystack = [
    proposal.summary,
    proposal.stack,
    ...proposal.features,
  ]
    .join(" ")
    .toLowerCase();

  const serviceKeywords: Record<string, string[]> = {
    "Custom Software Development": ["custom", "enterprise", "system", "platform"],
    "Web Application Development": ["web", "frontend", "react", "next", "dashboard", "portal"],
    "Mobile Application Development": ["mobile", "ios", "android", "app"],
    "Business Automation Systems": ["automation", "workflow", "integration", "crm", "erp"],
    "E-Commerce Solutions": ["e-commerce", "ecommerce", "shop", "cart", "payment", "checkout"],
    "UI/UX Design": ["ui", "ux", "design", "wireframe", "prototype"],
    "Cloud Solutions": ["cloud", "aws", "azure", "hosting", "deploy", "serverless"],
    "AI-Powered Applications": ["ai", "machine learning", "gemini", "llm", "chatbot", "intelligent"],
    "SEO & Digital Solutions": ["seo", "marketing", "analytics", "digital"],
  };

  const matched = companyProfile.services.filter((service) =>
    (serviceKeywords[service] ?? []).some((keyword) => haystack.includes(keyword))
  );

  return matched.length > 0 ? matched : [...companyProfile.services.slice(0, 4)];
}

function buildAboutConsultant(
  projectName: string,
  proposal: GeminiProposal
): ConsultantProfileSection {
  const stackSummary = proposal.stack.split("\n")[0]?.trim() ?? "modern web technologies";
  const featureFocus =
    proposal.features.slice(0, 3).join(", ") || "core business requirements";

  return {
    name: consultantProfile.name,
    title: consultantProfile.title,
    company: consultantProfile.company,
    introduction: `${consultantProfile.name} is a ${consultantProfile.title} of ${consultantProfile.company}. He specializes in ${consultantProfile.specializations.join(", ")}.`,
    experience:
      "With experience in designing and delivering modern web applications, enterprise systems, and custom software solutions, he focuses on helping businesses improve operational efficiency through innovative technology solutions.",
    projectEngagement: `For ${projectName}, ${consultantProfile.name.split(" ")[0]} will lead delivery using ${stackSummary}, with emphasis on ${featureFocus} to align technical execution with your business objectives.`,
    specializations: [...consultantProfile.specializations],
    profiles: { ...consultantProfile.profiles },
  };
}

function buildAboutCompany(proposal: GeminiProposal): CompanyProfileSection {
  const relevantServices = deriveRelevantServices(proposal);

  return {
    name: companyProfile.name,
    description: companyProfile.description,
    services: [...companyProfile.services],
    relevantServices,
    website: companyProfile.website,
    motto: companyProfile.motto,
    contactEmail: proposalBranding.email,
    contactWebsite: companyProfile.website.replace(/^https?:\/\//, ""),
  };
}

export function buildProposalDocument(
  input: BuildProposalDocumentInput
): ProposalDocument {
  const { proposal, requirements } = input;
  const trimmedRequirements = requirements.trim();
  const clientName = extractClientName(trimmedRequirements, proposal.summary);
  const projectName = extractProjectName(trimmedRequirements, proposal.summary);
  const schedule = generateWorkSchedule(proposal);
  const guidelines = generateDeveloperGuidelines(proposal);
  const { rows: costBreakdown, total: totalCost } = buildCostBreakdown(proposal);

  const cover: ProposalCover = {
    proposalId: generateProposalId(),
    proposalTitle: "Software Development Proposal",
    clientName,
    projectName,
    date: formatDisplayDate(),
    confidentialNotice:
      "CONFIDENTIAL - This document contains proprietary information intended solely for the named recipient. Unauthorised distribution is prohibited.",
  };

  return {
    cover,
    chairmansMessage: buildChairmansMessage(clientName, projectName, proposal.summary),
    executiveSummary: proposal.summary,
    projectBackground: trimmedRequirements,
    businessObjectives: buildBusinessObjectives(proposal.features, proposal.summary),
    proposedSolution: buildProposedSolution(proposal, projectName),
    functionalRequirements: proposal.features,
    technicalArchitecture: parseStackArchitecture(proposal.stack),
    developmentRoadmap: buildRoadmap(schedule.rows.map((row) => row.phase)),
    timeline: buildTimelineRows(schedule),
    totalDuration: schedule.totalDuration,
    costBreakdown,
    totalCost,
    deliverables: buildDeliverables(proposal.features),
    developerGuidelines: mapDeveloperGuidelines(guidelines),
    risksAndAssumptions: buildRisksAndAssumptions(proposal, trimmedRequirements),
    maintenanceAndSupport: buildMaintenanceSupport(proposal),
    termsAndConditions: getStandardTerms(),
    aboutConsultant: buildAboutConsultant(projectName, proposal),
    aboutCompany: buildAboutCompany(proposal),
  };
}
