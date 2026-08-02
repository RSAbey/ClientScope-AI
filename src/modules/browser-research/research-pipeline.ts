import { PIPELINE_STAGE_LABELS } from "@/constants/browser-research";
import { BrowserEventBus } from "@/modules/browser-research/events";
import { BrowserManager } from "@/modules/browser-research/browser-manager";
import { NavigationService } from "@/modules/browser-research/navigation-service";
import { getBrowserStore } from "@/modules/browser-research/store";
import { PIPELINE_STAGES } from "@/types/browser-research";
import type {
  PipelineStage,
  PipelineStageResult,
  ResearchPipelineRun,
} from "@/types/browser-research";

function buildStages(): PipelineStageResult[] {
  return PIPELINE_STAGES.map((stage) => ({
    stage,
    status: "pending",
    startedAt: null,
    completedAt: null,
    message: null,
    error: null,
  }));
}

/**
 * Research Pipeline — staged discovery flow.
 * Extract/scrape stages are stubs; collectors plug in later.
 */
export class ResearchPipeline {
  static list(): ResearchPipelineRun[] {
    return [...getBrowserStore().pipelineRuns].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
    );
  }

  static getById(id: string): ResearchPipelineRun | null {
    return getBrowserStore().pipelineRuns.find((r) => r.id === id) ?? null;
  }

  static listActive(): ResearchPipelineRun[] {
    return ResearchPipeline.list().filter(
      (r) => r.status === "pending" || r.status === "running"
    );
  }

  static create(input: {
    jobId?: string | null;
    sessionId?: string | null;
  }): ResearchPipelineRun {
    const store = getBrowserStore();
    const stamp = store.stamp();
    const run: ResearchPipelineRun = {
      id: store.createId("pipe"),
      jobId: input.jobId ?? null,
      sessionId: input.sessionId ?? null,
      status: "pending",
      currentStage: "queued",
      stages: buildStages(),
      createdAt: stamp,
      updatedAt: stamp,
      completedAt: null,
    };
    store.pipelineRuns.unshift(run);
    return run;
  }

  private static markStage(
    run: ResearchPipelineRun,
    stage: PipelineStage,
    status: PipelineStageResult["status"],
    message: string | null = null,
    error: string | null = null
  ) {
    const store = getBrowserStore();
    const entry = run.stages.find((s) => s.stage === stage);
    if (!entry) return;
    if (status === "running") {
      entry.startedAt = store.stamp();
      BrowserEventBus.emit({
        type: "pipeline.stage.started",
        message: `Pipeline ${run.id}: ${PIPELINE_STAGE_LABELS[stage]} started`,
        sessionId: run.sessionId,
        pipelineRunId: run.id,
        payload: { stage },
      });
    }
    if (status === "completed" || status === "failed" || status === "skipped") {
      entry.completedAt = store.stamp();
      BrowserEventBus.emit({
        type: status === "failed" ? "pipeline.stage.failed" : "pipeline.stage.completed",
        level: status === "failed" ? "error" : "info",
        message:
          error ||
          message ||
          `Pipeline ${run.id}: ${PIPELINE_STAGE_LABELS[stage]} ${status}`,
        sessionId: run.sessionId,
        pipelineRunId: run.id,
        payload: { stage, status },
      });
    }
    entry.status = status;
    entry.message = message;
    entry.error = error;
    run.currentStage = stage;
    run.updatedAt = store.stamp();
  }

  /**
   * Advances one architecture tick through stub stages (no scraping).
   */
  static async tick(runId: string): Promise<ResearchPipelineRun | null> {
    const run = ResearchPipeline.getById(runId);
    if (!run || run.status === "completed" || run.status === "failed" || run.status === "cancelled") {
      return run;
    }

    const store = getBrowserStore();
    run.status = "running";
    run.updatedAt = store.stamp();

    const next = run.stages.find(
      (s) => s.status === "pending" || s.status === "running"
    );
    if (!next) {
      run.status = "completed";
      run.completedAt = store.stamp();
      return run;
    }

    if (next.status === "pending") {
      ResearchPipeline.markStage(run, next.stage, "running");
    }

    try {
      switch (next.stage) {
        case "queued":
          ResearchPipeline.markStage(run, "queued", "completed", "Job accepted into pipeline");
          break;
        case "session_acquire": {
          let sessionId = run.sessionId;
          if (!sessionId) {
            const session = await BrowserManager.createSession({
              label: `Pipeline ${run.id}`,
              jobId: run.jobId,
            });
            sessionId = session.id;
            run.sessionId = sessionId;
            BrowserManager.setStatus(sessionId, "running", {
              pipelineRunId: run.id,
            });
          }
          ResearchPipeline.markStage(
            run,
            "session_acquire",
            "completed",
            `Session ${sessionId}`
          );
          break;
        }
        case "navigate": {
          const session = run.sessionId
            ? BrowserManager.getSession(run.sessionId)
            : null;
          const url =
            session?.targetUrl ||
            session?.currentUrl ||
            "https://example.com/architecture-stub";
          if (run.sessionId) {
            await NavigationService.navigate({
              sessionId: run.sessionId,
              url,
            });
          }
          ResearchPipeline.markStage(
            run,
            "navigate",
            "completed",
            `Navigated (stub) → ${url}`
          );
          break;
        }
        case "extract":
          ResearchPipeline.markStage(
            run,
            "extract",
            "completed",
            "Extract skipped — collector not implemented"
          );
          break;
        case "normalize":
          ResearchPipeline.markStage(
            run,
            "normalize",
            "completed",
            "Normalize stub — no payload"
          );
          break;
        case "validate":
          ResearchPipeline.markStage(
            run,
            "validate",
            "completed",
            "Validation deferred to Lead Validation Pipeline"
          );
          break;
        case "persist":
          ResearchPipeline.markStage(
            run,
            "persist",
            "completed",
            "Persist stub — no leads written"
          );
          break;
        case "complete":
          ResearchPipeline.markStage(run, "complete", "completed", "Pipeline finished");
          run.status = "completed";
          run.completedAt = store.stamp();
          break;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Pipeline stage failed";
      ResearchPipeline.markStage(run, next.stage, "failed", null, message);
      run.status = "failed";
      run.completedAt = store.stamp();
    }

    return run;
  }

  static async runToCompletion(runId: string): Promise<ResearchPipelineRun | null> {
    let run = ResearchPipeline.getById(runId);
    let guard = 0;
    while (run && (run.status === "pending" || run.status === "running") && guard < 20) {
      run = await ResearchPipeline.tick(runId);
      guard += 1;
    }
    return run;
  }
}
