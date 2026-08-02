"use server";

import { revalidatePath } from "next/cache";

import { BrowserHealthDiagnostics } from "@/modules/browser-research/browser-health";
import { LeadExtractionEngine } from "@/modules/lead-extraction/engine";
import {
  leadExtractionHtmlInputSchema,
  leadExtractionUrlInputSchema,
} from "@/schemas/lead-extraction";

function revalidateExtraction() {
  revalidatePath("/app/engine/extraction");
  revalidatePath("/app/engine");
}

export async function extractFromHtmlAction(formData: FormData): Promise<void> {
  const parsed = leadExtractionHtmlInputSchema.safeParse({
    pageUrl: String(formData.get("pageUrl") ?? ""),
    pageTitle: String(formData.get("pageTitle") ?? ""),
    html: String(formData.get("html") ?? ""),
  });
  if (!parsed.success) return;

  const pageUrl =
    parsed.data.pageUrl ||
    (parsed.data.html.match(/https?:\/\/[^\s"'<>]+/i)?.[0] ?? "https://example.local/");

  LeadExtractionEngine.extractFromHtml({
    html: parsed.data.html,
    pageUrl,
    pageTitle: parsed.data.pageTitle || "",
    browserMetadata: { adapterName: "manual-html" },
  });
  revalidateExtraction();
}

export async function extractFromUrlAction(formData: FormData): Promise<void> {
  if (!BrowserHealthDiagnostics.isHealthy()) return;

  const parsed = leadExtractionUrlInputSchema.safeParse({
    targetUrl: String(formData.get("targetUrl") ?? ""),
  });
  if (!parsed.success) return;

  await LeadExtractionEngine.extractFromUrl(parsed.data.targetUrl);
  revalidateExtraction();
}
