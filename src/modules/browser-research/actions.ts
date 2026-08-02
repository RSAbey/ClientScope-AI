"use server";

import { revalidatePath } from "next/cache";

import { ResearchEngine } from "@/modules/browser-research/research-engine";
import {
  createSessionSchema,
  dispatchRequestSchema,
  leadValidationInputSchema,
  navigationRequestSchema,
} from "@/schemas/browser-research";

function revalidateEngine() {
  [
    "/app/engine",
    "/app/engine/sessions",
    "/app/engine/running",
    "/app/engine/logs",
    "/app/engine/errors",
    "/app/engine/pipeline",
    "/app/engine/control",
  ].forEach((path) => revalidatePath(path));
}

export async function startEngineAction(): Promise<void> {
  ResearchEngine.bootstrap();
  ResearchEngine.state.start();
  revalidateEngine();
}

export async function stopEngineAction(): Promise<void> {
  ResearchEngine.state.stop();
  revalidateEngine();
}

export async function createBrowserSessionAction(formData: FormData): Promise<void> {
  ResearchEngine.bootstrap();
  const parsed = createSessionSchema.safeParse({
    label: String(formData.get("label") ?? "") || undefined,
    jobId: String(formData.get("jobId") ?? "") || null,
    targetUrl: String(formData.get("targetUrl") ?? "") || null,
  });
  if (!parsed.success) return;
  await ResearchEngine.browserManager.createSession(parsed.data);
  revalidateEngine();
}

export async function closeBrowserSessionAction(formData: FormData): Promise<void> {
  await ResearchEngine.browserManager.close(String(formData.get("sessionId") ?? ""));
  revalidateEngine();
}

export async function pauseBrowserSessionAction(formData: FormData): Promise<void> {
  await ResearchEngine.browserManager.pause(String(formData.get("sessionId") ?? ""));
  revalidateEngine();
}

export async function resumeBrowserSessionAction(formData: FormData): Promise<void> {
  await ResearchEngine.browserManager.resume(String(formData.get("sessionId") ?? ""));
  revalidateEngine();
}

export async function navigateSessionAction(formData: FormData): Promise<void> {
  const parsed = navigationRequestSchema.safeParse({
    sessionId: String(formData.get("sessionId") ?? ""),
    url: String(formData.get("url") ?? ""),
  });
  if (!parsed.success) return;
  await ResearchEngine.navigation.navigate(parsed.data);
  revalidateEngine();
}

export async function dispatchResearchAction(formData: FormData): Promise<void> {
  ResearchEngine.bootstrap();
  const parsed = dispatchRequestSchema.safeParse({
    jobId: String(formData.get("jobId") ?? "") || `manual_${Date.now()}`,
    targetUrl: String(formData.get("targetUrl") ?? "") || null,
    priority: Number(formData.get("priority") ?? 50),
    label: String(formData.get("label") ?? "") || undefined,
  });
  if (!parsed.success) return;
  const result = await ResearchEngine.dispatcher.dispatch(parsed.data);
  await ResearchEngine.pipeline.runToCompletion(result.pipelineRunId);
  revalidateEngine();
}

export async function tickDispatcherAction(): Promise<void> {
  ResearchEngine.bootstrap();
  await ResearchEngine.dispatcher.tick();
  revalidateEngine();
}

export async function runValidationAction(formData: FormData): Promise<void> {
  const parsed = leadValidationInputSchema.safeParse({
    companyName: String(formData.get("companyName") ?? ""),
    phone: String(formData.get("phone") ?? "") || null,
    email: String(formData.get("email") ?? "") || null,
    website: String(formData.get("website") ?? "") || null,
    rating: formData.get("rating") ? Number(formData.get("rating")) : null,
    industry: String(formData.get("industry") ?? "") || null,
  });
  if (!parsed.success) return;
  await ResearchEngine.validation.validate(parsed.data);
  revalidateEngine();
}

export async function clearBrowserLogsAction(): Promise<void> {
  ResearchEngine.events.clear();
  revalidateEngine();
}

export async function openUrlAction(formData: FormData): Promise<void> {
  ResearchEngine.bootstrap();
  const parsed = navigationRequestSchema.safeParse({
    sessionId: String(formData.get("sessionId") ?? ""),
    url: String(formData.get("url") ?? ""),
  });
  if (!parsed.success) return;
  await ResearchEngine.browserManager.openUrl(parsed.data.sessionId, parsed.data.url);
  revalidateEngine();
}

export async function reloadSessionAction(formData: FormData): Promise<void> {
  ResearchEngine.bootstrap();
  await ResearchEngine.browserManager.reload(String(formData.get("sessionId") ?? ""));
  revalidateEngine();
}

export async function goBackSessionAction(formData: FormData): Promise<void> {
  ResearchEngine.bootstrap();
  await ResearchEngine.browserManager.goBack(String(formData.get("sessionId") ?? ""));
  revalidateEngine();
}

export async function goForwardSessionAction(formData: FormData): Promise<void> {
  ResearchEngine.bootstrap();
  await ResearchEngine.browserManager.goForward(String(formData.get("sessionId") ?? ""));
  revalidateEngine();
}

export async function screenshotSessionAction(formData: FormData): Promise<void> {
  ResearchEngine.bootstrap();
  await ResearchEngine.browserManager.captureScreenshot(
    String(formData.get("sessionId") ?? "")
  );
  revalidateEngine();
}

export async function captureHtmlSessionAction(formData: FormData): Promise<void> {
  ResearchEngine.bootstrap();
  await ResearchEngine.browserManager.captureHtml(String(formData.get("sessionId") ?? ""));
  revalidateEngine();
}

export async function refreshSessionMetaAction(formData: FormData): Promise<void> {
  ResearchEngine.bootstrap();
  await ResearchEngine.browserManager.refreshPreview(
    String(formData.get("sessionId") ?? "")
  );
  revalidateEngine();
}

export async function closeBrowserAction(): Promise<void> {
  ResearchEngine.bootstrap();
  await ResearchEngine.browserManager.closeBrowser();
  revalidateEngine();
}

export async function launchBrowserControlAction(formData: FormData): Promise<void> {
  ResearchEngine.bootstrap();
  const url = String(formData.get("url") ?? "").trim() || "https://example.com";
  const label = String(formData.get("label") ?? "").trim() || "Browser Control";
  await ResearchEngine.browserManager.createSession({
    label,
    targetUrl: url,
  });
  revalidateEngine();
}
