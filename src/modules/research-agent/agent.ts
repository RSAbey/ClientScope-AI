import { ResearchExecutor } from "@/modules/research-agent/executor";
import { ResearchMemory } from "@/modules/research-agent/memory";
import { ResearchObserver } from "@/modules/research-agent/observer";
import { ResearchPlanner } from "@/modules/research-agent/planner";
import { ResearchResultParser } from "@/modules/research-agent/parser";
import { getResearchAgentStore } from "@/modules/research-agent/store";
import { ResearchValidator } from "@/modules/research-agent/validator";
import type { ResearchAgentRun } from "@/types/research-agent";

/**
 * Working Research Agent — browser intelligence via BrowserManager only.
 */
export class ResearchAgent {
  static planner = ResearchPlanner;
  static executor = ResearchExecutor;
  static observer = ResearchObserver;
  static memory = ResearchMemory;
  static parser = ResearchResultParser;
  static validator = ResearchValidator;

  static getCurrentRun(): ResearchAgentRun | null {
    const store = getResearchAgentStore();
    if (!store.currentRunId) return store.runs[0] ?? null;
    return store.runs.find((r) => r.id === store.currentRunId) ?? null;
  }

  static listRuns(): ResearchAgentRun[] {
    return [...getResearchAgentStore().runs];
  }

  /** Receive research job → full pipeline → structured JSON. */
  static async receiveJob(input: {
    title?: string;
    targetUrl: string;
    notes?: string | null;
  }): Promise<ResearchAgentRun> {
    const run = ResearchPlanner.createRun({
      title: input.title?.trim() || "URL Research",
      targetUrl: input.targetUrl.trim(),
      notes: input.notes ?? null,
    });
    return ResearchExecutor.execute(run);
  }
}
