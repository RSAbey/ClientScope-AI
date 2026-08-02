import { BrowserManager } from "@/modules/browser-research/browser-manager";
import { ResearchEngine } from "@/modules/browser-research/research-engine";
import { ResearchMemory } from "@/modules/research-agent/memory";
import { ResearchObserver } from "@/modules/research-agent/observer";
import { ResearchResultParser } from "@/modules/research-agent/parser";
import { getResearchAgentStore } from "@/modules/research-agent/store";
import { ResearchValidator } from "@/modules/research-agent/validator";
import type {
  ResearchAgentRun,
  ResearchExecutionStep,
  ResearchStepKey,
} from "@/types/research-agent";

/**
 * Research Executor — runs the plan using BrowserManager only.
 * Never imports or calls Playwright directly.
 */
export class ResearchExecutor {
  static async execute(run: ResearchAgentRun): Promise<ResearchAgentRun> {
    const store = getResearchAgentStore();
    run.status = "running";
    run.startedAt = store.stamp();
    run.updatedAt = run.startedAt;
    run.errorMessage = null;

    try {
      await runStep(run, "receive_job", async () => {
        ResearchObserver.think(
          run,
          `Received research job "${run.job.title}" for ${run.job.targetUrl}.`,
          "receive_job"
        );
        ResearchMemory.write(run, "job", run.job);
      });

      await runStep(run, "create_plan", async () => {
        ResearchObserver.think(
          run,
          "Created execution plan: session → navigate → observe → HTML → extract → validate → return.",
          "create_plan"
        );
        ResearchMemory.write(
          run,
          "plan",
          run.steps.map((s) => s.key)
        );
      });

      await runStep(run, "request_session", async () => {
        ResearchEngine.bootstrap();
        ResearchObserver.think(
          run,
          "Requesting browser session through BrowserManager (no direct Playwright).",
          "request_session"
        );
        const session = await BrowserManager.createSession({
          label: `Research: ${run.job.title}`,
          targetUrl: null,
        });
        run.sessionId = session.id;
        ResearchMemory.write(run, "sessionId", session.id);
        ResearchObserver.think(
          run,
          `Browser session acquired: ${session.id}`,
          "request_session"
        );
      });

      await runStep(run, "navigate", async () => {
        if (!run.sessionId) throw new Error("No browser session");
        ResearchObserver.think(
          run,
          `Navigating via BrowserManager.openUrl → ${run.job.targetUrl}`,
          "navigate"
        );
        await BrowserManager.openUrl(run.sessionId, run.job.targetUrl);
        const info = await BrowserManager.readPageInfo(run.sessionId);
        run.currentUrl = info.url;
        run.currentTitle = info.title || null;
        ResearchMemory.write(run, "navigation", info);
      });

      await runStep(run, "observe", async () => {
        if (!run.sessionId) throw new Error("No browser session");
        const info = await BrowserManager.readPageInfo(run.sessionId);
        ResearchObserver.observePage(run, info);
        ResearchMemory.write(run, "observation", info);
      });

      let html = "";
      await runStep(run, "read_html", async () => {
        if (!run.sessionId) throw new Error("No browser session");
        ResearchObserver.think(
          run,
          "Reading full HTML through BrowserManager.readHtml.",
          "read_html"
        );
        html = await BrowserManager.readHtml(run.sessionId);
        ResearchMemory.write(run, "htmlLength", html.length);
        ResearchObserver.think(
          run,
          `HTML captured (${html.length} characters).`,
          "read_html"
        );
      });

      await runStep(run, "extract", async () => {
        ResearchObserver.think(
          run,
          "Extracting title, meta description, headings, links, and images.",
          "extract"
        );
        const extracted = ResearchResultParser.parse(
          html,
          run.currentUrl || run.job.targetUrl,
          run.currentTitle || ""
        );
        run.extractedData = extracted;
        ResearchMemory.write(run, "extracted", extracted);
        ResearchObserver.think(
          run,
          `Extracted ${extracted.stats.headingCount} headings, ${extracted.stats.linkCount} links, ${extracted.stats.imageCount} images.`,
          "extract"
        );
      });

      await runStep(run, "validate", async () => {
        if (!run.extractedData) throw new Error("No extracted data");
        ResearchObserver.think(run, "Validating extracted structured data.", "validate");
        const validation = ResearchValidator.validate(run.extractedData);
        run.validation = validation;
        ResearchMemory.write(run, "validation", validation);
        ResearchObserver.think(
          run,
          `Validation ${validation.passed ? "passed" : "completed with warnings"} (score ${validation.score}).`,
          "validate"
        );
        const critical = validation.checks.filter(
          (c) =>
            ["has_url", "has_title", "html_non_empty", "not_maps"].includes(c.name) &&
            !c.passed
        );
        if (critical.length > 0) {
          throw new Error(`Validation failed: ${critical.map((c) => c.name).join(", ")}`);
        }
      });

      await runStep(run, "return_results", async () => {
        run.structuredJson = {
          job: run.job,
          page: {
            url: run.extractedData?.url,
            title: run.extractedData?.title,
            metaDescription: run.extractedData?.metaDescription,
          },
          headings: run.extractedData?.headings ?? [],
          links: run.extractedData?.links ?? [],
          images: run.extractedData?.images ?? [],
          stats: run.extractedData?.stats ?? null,
          validation: run.validation,
          sessionId: run.sessionId,
        };
        ResearchMemory.write(run, "result", run.structuredJson);
        ResearchObserver.think(
          run,
          "Returning structured JSON research result.",
          "return_results"
        );
      });

      run.status = "completed";
      run.completedAt = store.stamp();
      run.updatedAt = run.completedAt;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Research run failed";
      run.status = "failed";
      run.errorMessage = message;
      run.completedAt = store.stamp();
      run.updatedAt = run.completedAt;
      ResearchObserver.think(run, `Run failed: ${message}`, null);
    } finally {
      if (run.sessionId) {
        try {
          await BrowserManager.close(run.sessionId);
          ResearchObserver.think(
            run,
            `Browser session closed via BrowserManager: ${run.sessionId}`,
            null
          );
        } catch {
          /* ignore close errors */
        }
      }
    }

    return run;
  }
}

async function runStep(
  run: ResearchAgentRun,
  key: ResearchStepKey,
  fn: () => Promise<void>
): Promise<void> {
  const store = getResearchAgentStore();
  const step = run.steps.find((s) => s.key === key) as ResearchExecutionStep;
  step.status = "running";
  step.startedAt = store.stamp();
  run.updatedAt = step.startedAt;
  try {
    await fn();
    step.status = "completed";
    step.completedAt = store.stamp();
    step.thought =
      run.thoughts.filter((t) => t.stepKey === key).at(-1)?.message ?? null;
    run.updatedAt = step.completedAt;
  } catch (error) {
    step.status = "failed";
    step.error = error instanceof Error ? error.message : "Step failed";
    step.completedAt = store.stamp();
    run.updatedAt = step.completedAt;
    throw error;
  }
}
