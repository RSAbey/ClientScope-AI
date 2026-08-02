import { getResearchAgentStore } from "@/modules/research-agent/store";
import { RESEARCH_STEP_KEYS } from "@/types/research-agent";
import type {
  ResearchAgentJob,
  ResearchAgentRun,
  ResearchExecutionStep,
} from "@/types/research-agent";

const STEP_LABELS: Record<(typeof RESEARCH_STEP_KEYS)[number], string> = {
  receive_job: "Receive Research Job",
  create_plan: "Create Execution Plan",
  request_session: "Request Browser Session",
  navigate: "Navigate",
  observe: "Observe",
  read_html: "Read HTML",
  extract: "Extract Structured Data",
  validate: "Validate",
  return_results: "Return Results",
};

/** Research Planner — builds the fixed browser-intelligence execution plan. */
export class ResearchPlanner {
  static createSteps(): ResearchExecutionStep[] {
    return RESEARCH_STEP_KEYS.map((key) => ({
      key,
      label: STEP_LABELS[key],
      status: "pending",
      thought: null,
      startedAt: null,
      completedAt: null,
      error: null,
    }));
  }

  static createRun(job: Omit<ResearchAgentJob, "id" | "createdAt">): ResearchAgentRun {
    const store = getResearchAgentStore();
    const stamp = store.stamp();
    const run: ResearchAgentRun = {
      id: store.createId("rrun"),
      job: {
        id: store.createId("rjob"),
        title: job.title,
        targetUrl: job.targetUrl,
        notes: job.notes ?? null,
        createdAt: stamp,
      },
      status: "idle",
      sessionId: null,
      currentUrl: null,
      currentTitle: null,
      steps: ResearchPlanner.createSteps(),
      thoughts: [],
      extractedData: null,
      validation: null,
      structuredJson: null,
      errorMessage: null,
      startedAt: null,
      completedAt: null,
      createdAt: stamp,
      updatedAt: stamp,
    };
    store.runs.unshift(run);
    store.currentRunId = run.id;
    return run;
  }
}
