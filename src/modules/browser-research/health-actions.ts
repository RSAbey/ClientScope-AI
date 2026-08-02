"use server";

import { revalidatePath } from "next/cache";

import { BrowserHealthDiagnostics } from "@/modules/browser-research/browser-health";

export async function runBrowserHealthAction(): Promise<void> {
  await BrowserHealthDiagnostics.run();
  revalidatePath("/app/engine/health");
  revalidatePath("/app/engine");
  revalidatePath("/app/engine/control");
  revalidatePath("/app/engine/extraction");
  revalidatePath("/app/agents/research");
}
