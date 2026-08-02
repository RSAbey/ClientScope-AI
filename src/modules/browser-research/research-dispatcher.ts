import { BrowserEventBus } from "@/modules/browser-research/events";
import { BrowserManager } from "@/modules/browser-research/browser-manager";
import { BrowserQueue } from "@/modules/browser-research/queue";
import { BrowserStateService } from "@/modules/browser-research/browser-state";
import { ResearchPipeline } from "@/modules/browser-research/research-pipeline";
import type { DispatchRequest, ResearchPipelineRun } from "@/types/browser-research";

/**
 * Research Dispatcher — routes research jobs into browser queue + pipeline.
 */
export class ResearchDispatcher {
  static async dispatch(request: DispatchRequest): Promise<{
    queueId: string;
    pipelineRunId: string;
    sessionId: string | null;
  }> {
    const state = BrowserStateService.get();
    if (state.state === "stopped") {
      BrowserStateService.start();
    }

    const queueItem = BrowserQueue.enqueue({
      jobId: request.jobId,
      action: "research",
      targetUrl: request.targetUrl ?? null,
      priority: request.priority ?? 50,
    });

    BrowserEventBus.emit({
      type: "dispatcher.dispatched",
      message: `Dispatched research job ${request.jobId}`,
      payload: { jobId: request.jobId, queueId: queueItem.id },
    });

    let sessionId: string | null = null;
    try {
      const session = await BrowserManager.createSession({
        label: request.label || `Job ${request.jobId}`,
        jobId: request.jobId,
        targetUrl: request.targetUrl ?? null,
      });
      sessionId = session.id;
      BrowserQueue.updateStatus(queueItem.id, "running", { sessionId });
      BrowserManager.setStatus(sessionId, "running");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Dispatch failed";
      BrowserQueue.updateStatus(queueItem.id, "failed", { lastError: message });
      throw error;
    }

    const run = ResearchPipeline.create({
      jobId: request.jobId,
      sessionId,
    });

    return {
      queueId: queueItem.id,
      pipelineRunId: run.id,
      sessionId,
    };
  }

  /**
   * Architecture worker tick — claims queue work and advances pipeline stubs.
   */
  static async tick(): Promise<{
    processed: boolean;
    pipelineRun: ResearchPipelineRun | null;
  }> {
    const state = BrowserStateService.get();
    if (state.state === "stopped") {
      return { processed: false, pipelineRun: null };
    }

    const active = ResearchPipeline.listActive();
    if (active[0]) {
      const pipelineRun = await ResearchPipeline.tick(active[0].id);
      if (pipelineRun?.status === "completed" || pipelineRun?.status === "failed") {
        const queueItem = BrowserQueue.list().find(
          (q) =>
            q.sessionId === pipelineRun.sessionId &&
            (q.status === "running" || q.status === "claimed")
        );
        if (queueItem) {
          BrowserQueue.updateStatus(
            queueItem.id,
            pipelineRun.status === "completed" ? "completed" : "failed",
            {
              lastError: pipelineRun.status === "failed" ? "Pipeline failed" : null,
            }
          );
        }
      }
      return { processed: true, pipelineRun };
    }

    const claimed = BrowserQueue.claimNext();
    if (!claimed) {
      return { processed: false, pipelineRun: null };
    }

    BrowserQueue.updateStatus(claimed.id, "running");
    const run = ResearchPipeline.create({
      jobId: claimed.jobId,
      sessionId: claimed.sessionId,
    });
    const pipelineRun = await ResearchPipeline.tick(run.id);
    return { processed: true, pipelineRun };
  }
}
