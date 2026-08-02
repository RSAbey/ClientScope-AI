import { BrowserManager } from "@/modules/browser-research/browser-manager";
import { PlaywrightAdapter } from "@/modules/browser-research/playwright-adapter";
import { BrowserEventBus } from "@/modules/browser-research/events";
import { BrowserQueue } from "@/modules/browser-research/queue";
import { BrowserStateService } from "@/modules/browser-research/browser-state";
import { LeadValidationPipeline } from "@/modules/browser-research/lead-validation-pipeline";
import { NavigationService } from "@/modules/browser-research/navigation-service";
import { ResearchDispatcher } from "@/modules/browser-research/research-dispatcher";
import { ResearchPipeline } from "@/modules/browser-research/research-pipeline";
import { getBrowserStore } from "@/modules/browser-research/store";
import type { ResearchEngineMetrics } from "@/types/browser-research";

/**
 * Research Engine — top-level facade.
 * Sprint 05 registers PlaywrightAdapter for real browser control.
 */
export class ResearchEngine {
  static browserManager = BrowserManager;
  static sessions = BrowserManager;
  static events = BrowserEventBus;
  static queue = BrowserQueue;
  static state = BrowserStateService;
  static navigation = NavigationService;
  static pipeline = ResearchPipeline;
  static validation = LeadValidationPipeline;
  static dispatcher = ResearchDispatcher;

  static bootstrap(): void {
    const store = getBrowserStore();
    BrowserManager.registerAdapter(PlaywrightAdapter.getShared());
    if (store.engine.state === "stopped") {
      BrowserStateService.start();
    }
    BrowserEventBus.emit({
      type: "log.info",
      message:
        "Research Engine bootstrapped with PlaywrightAdapter (browser control only).",
      payload: { adapter: "playwright-adapter" },
    });
  }

  static getMetrics(): ResearchEngineMetrics {
    ResearchEngine.bootstrap();
    const sessions = BrowserManager.listSessions();
    const events = BrowserEventBus.list(500);
    const pipelines = ResearchPipeline.list();
    const engine = BrowserStateService.get();

    return {
      engineState: engine.state,
      sessionsTotal: sessions.length,
      sessionsRunning: BrowserManager.listRunning().length,
      sessionsIdle: sessions.filter((s) => s.status === "idle").length,
      sessionsError: sessions.filter((s) => s.status === "error").length,
      queueDepth: BrowserQueue.depth(),
      pipelineRunsActive: ResearchPipeline.listActive().length,
      pipelineRunsCompleted: pipelines.filter((p) => p.status === "completed").length,
      validationRuns: LeadValidationPipeline.list().length,
      errorCount: events.filter((e) => e.level === "error").length,
      eventCount: events.length,
      adapterReady: Boolean(BrowserManager.getAdapter()?.ready),
    };
  }
}
