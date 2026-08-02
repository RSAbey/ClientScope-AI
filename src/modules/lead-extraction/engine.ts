import { BrowserManager } from "@/modules/browser-research/browser-manager";
import { ResearchEngine } from "@/modules/browser-research/research-engine";
import { DuplicateDetector } from "@/modules/lead-extraction/duplicate-detector";
import { UniversalExtractor } from "@/modules/lead-extraction/extractors/universal";
import { getLeadExtractionStore } from "@/modules/lead-extraction/store";
import { ExtractionValidator } from "@/modules/lead-extraction/validator";
import type {
  BrowserMetadata,
  LeadExtractionInput,
  LeadExtractionRun,
} from "@/types/lead-extraction";

/**
 * Lead Extraction Engine — universal DOM-based lead extraction for any website.
 */
export class LeadExtractionEngine {
  static getCurrentRun(): LeadExtractionRun | null {
    const store = getLeadExtractionStore();
    if (!store.currentRunId) return store.runs[0] ?? null;
    return store.runs.find((r) => r.id === store.currentRunId) ?? null;
  }

  static listRuns(): LeadExtractionRun[] {
    return [...getLeadExtractionStore().runs];
  }

  /** Extract from provided HTML + metadata (primary path). */
  static extractFromHtml(
    input: LeadExtractionInput,
    sourceMode: "html" | "url" = "html"
  ): LeadExtractionRun {
    const store = getLeadExtractionStore();
    const stamp = store.stamp();
    const run: LeadExtractionRun = {
      id: store.createId("xrun"),
      status: "running",
      input: {
        pageUrl: input.pageUrl || "",
        pageTitle: input.pageTitle || "",
        htmlLength: input.html.length,
        sourceMode,
        browserMetadata: input.browserMetadata ?? null,
      },
      result: null,
      validation: null,
      duplicates: [],
      structuredJson: null,
      errorMessage: null,
      createdAt: stamp,
      updatedAt: stamp,
      completedAt: null,
    };
    store.runs.unshift(run);
    store.currentRunId = run.id;

    try {
      const result = UniversalExtractor.extract(input);
      const validation = ExtractionValidator.validate(result);
      const prior = store.runs
        .filter((r) => r.id !== run.id && r.result)
        .map((r) => ({
          id: r.id,
          companyName: r.result!.companyName || "(unknown)",
          email: r.result!.email,
          website: r.result!.website,
          phone: r.result!.phone,
        }));
      const duplicates = DuplicateDetector.findDuplicates(result, prior);

      run.result = result;
      run.validation = validation;
      run.duplicates = duplicates;
      run.structuredJson = toJson(result, validation, duplicates, run.input);
      run.status = "completed";
      run.completedAt = store.stamp();
      run.updatedAt = run.completedAt;
    } catch (error) {
      run.status = "failed";
      run.errorMessage = error instanceof Error ? error.message : "Extraction failed";
      run.completedAt = store.stamp();
      run.updatedAt = run.completedAt;
    }

    return run;
  }

  /** Fetch any public URL via BrowserManager, then extract (no site hardcoding). */
  static async extractFromUrl(targetUrl: string): Promise<LeadExtractionRun> {
    ResearchEngine.bootstrap();
    let sessionId: string | null = null;
    try {
      const session = await BrowserManager.createSession({
        label: `Lead Extraction: ${targetUrl}`,
        targetUrl: null,
      });
      sessionId = session.id;
      await BrowserManager.openUrl(sessionId, targetUrl);
      const info = await BrowserManager.readPageInfo(sessionId);
      const html = await BrowserManager.readHtml(sessionId);
      const metadata: BrowserMetadata = {
        adapterName: "playwright",
        sessionId,
      };
      return LeadExtractionEngine.extractFromHtml({
        html,
        pageUrl: info.url || targetUrl,
        pageTitle: info.title || "",
        browserMetadata: metadata,
      }, "url");
    } finally {
      if (sessionId) {
        try {
          await BrowserManager.close(sessionId);
        } catch {
          /* ignore */
        }
      }
    }
  }
}

function toJson(
  result: ReturnType<typeof UniversalExtractor.extract>,
  validation: ReturnType<typeof ExtractionValidator.validate>,
  duplicates: ReturnType<typeof DuplicateDetector.findDuplicates>,
  input: LeadExtractionRun["input"]
): Record<string, unknown> {
  return {
    companyName: result.companyName,
    industry: result.industry,
    phone: result.phone,
    email: result.email,
    website: result.website,
    address: result.address,
    socialLinks: result.socialLinks,
    rating: result.rating,
    businessDescription: result.businessDescription,
    recommendedServices: result.recommendedServices,
    leadScore: result.leadScore,
    confidence: result.confidence,
    contactName: result.contactName,
    location: result.location,
    country: result.country,
    validation,
    duplicates,
    fieldConfidences: result.fieldConfidences,
    source: input,
  };
}
