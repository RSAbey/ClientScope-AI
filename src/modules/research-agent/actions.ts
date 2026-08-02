"use server";

import { revalidatePath } from "next/cache";

import { BrowserHealthDiagnostics } from "@/modules/browser-research/browser-health";
import { ResearchAgent } from "@/modules/research-agent/agent";
import { researchJobInputSchema } from "@/schemas/research-agent";

function revalidateResearchAgent() {
  revalidatePath("/app/agents/research");
  revalidatePath("/app/agents");
}

export async function runResearchAgentAction(formData: FormData): Promise<void> {
  if (!BrowserHealthDiagnostics.isHealthy()) return;

  const parsed = researchJobInputSchema.safeParse({
    title: String(formData.get("title") ?? "") || "URL Research",
    targetUrl: String(formData.get("targetUrl") ?? ""),
    notes: String(formData.get("notes") ?? "") || null,
  });
  if (!parsed.success) return;

  // Block Google Maps explicitly
  if (/google\.[^/]*\/maps|maps\.google\./i.test(parsed.data.targetUrl)) {
    return;
  }

  await ResearchAgent.receiveJob(parsed.data);
  revalidateResearchAgent();
}
