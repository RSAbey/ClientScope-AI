import { AgentRegistry } from "@/modules/ai-agents/registry";
import type { AgentDefinition } from "@/types/ai-agents";

export const CoreAgentDefinition: AgentDefinition = {
  kind: "core",
  describe: () =>
    "Orchestrates routing and shared agent utilities. Future LLM orchestration plugs here.",
  createConfiguration: () =>
    AgentRegistry.defaultConfiguration("core", {
      description: "Core orchestration agent for ClientScope AI.",
      capabilities: ["routing", "memory", "planning", "observation"],
    }),
};

export const SalesAgentDefinition: AgentDefinition = {
  kind: "sales",
  describe: () =>
    "Sales discovery, outreach coaching, and CRM assistance (architecture stub).",
  createConfiguration: () =>
    AgentRegistry.defaultConfiguration("sales", {
      description: "AI Sales Agent for opportunity handling and outreach planning.",
      capabilities: ["outreach", "crm-notes", "objection-handling"],
    }),
};

export const ResearchAgentDefinition: AgentDefinition = {
  kind: "research",
  describe: () =>
    "Working Research Agent — plan, BrowserManager session, navigate, observe, extract HTML intelligence, validate, return JSON.",
  createConfiguration: () =>
    AgentRegistry.defaultConfiguration("research", {
      description:
        "Sprint 06 Research Agent: browser intelligence via BrowserManager only (no Maps / CRM / proposals).",
      capabilities: [
        "research-planner",
        "research-executor",
        "browser-manager",
        "html-extract",
        "validate",
      ],
      settings: {
        maxConcurrentTasks: 2,
        planningEnabled: true,
        observationEnabled: true,
        memoryEnabled: true,
        browserAccessEnabled: true,
        llmProvider: "none",
        temperature: 0.3,
        maxTokens: 4096,
      },
    }),
};

export const ProposalAgentDefinition: AgentDefinition = {
  kind: "proposal",
  describe: () =>
    "Proposal structuring agent. Future Gemini proposal generation plugs here — not in Sprint 04.",
  createConfiguration: () =>
    AgentRegistry.defaultConfiguration("proposal", {
      description: "Proposal Agent for outline and document preparation stubs.",
      capabilities: ["outline", "pricing-stub", "export-stub"],
    }),
};

export const EmailAgentDefinition: AgentDefinition = {
  kind: "email",
  describe: () =>
    "Email composition and sequence planning agent (architecture stub).",
  createConfiguration: () =>
    AgentRegistry.defaultConfiguration("email", {
      description: "Email Agent for templates and personalization stubs.",
      capabilities: ["templates", "personalization", "sequence-stub"],
    }),
};

export const CeoAgentDefinition: AgentDefinition = {
  kind: "ceo",
  describe: () =>
    "Executive briefing agent for KPI rollups and risk flags (architecture stub).",
  createConfiguration: () =>
    AgentRegistry.defaultConfiguration("ceo", {
      description: "CEO Agent for executive summaries and strategic signals.",
      capabilities: ["kpi-rollup", "briefing", "risk-flags"],
    }),
};

export const BUILTIN_AGENT_DEFINITIONS: AgentDefinition[] = [
  CoreAgentDefinition,
  SalesAgentDefinition,
  ResearchAgentDefinition,
  ProposalAgentDefinition,
  EmailAgentDefinition,
  CeoAgentDefinition,
];
