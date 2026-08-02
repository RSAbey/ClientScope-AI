import type {
  ExtractedPageData,
  ResearchValidationResult,
} from "@/types/research-agent";

/** Research Validator — structural checks on extracted page intelligence. */
export class ResearchValidator {
  static validate(data: ExtractedPageData): ResearchValidationResult {
    const checks = [
      {
        name: "has_url",
        passed: Boolean(data.url),
        message: data.url ? "URL present" : "URL missing",
      },
      {
        name: "has_title",
        passed: Boolean(data.title?.trim()),
        message: data.title?.trim()
          ? `Title: ${data.title.slice(0, 80)}`
          : "Page title missing",
      },
      {
        name: "html_non_empty",
        passed: data.stats.htmlLength > 0,
        message:
          data.stats.htmlLength > 0
            ? `HTML length ${data.stats.htmlLength}`
            : "HTML empty",
      },
      {
        name: "has_structure",
        passed:
          data.headings.length > 0 ||
          data.links.length > 0 ||
          data.images.length > 0 ||
          Boolean(data.metaDescription),
        message:
          data.headings.length || data.links.length || data.images.length
            ? `Found ${data.headings.length} headings, ${data.links.length} links, ${data.images.length} images`
            : "Little structural content found",
      },
      {
        name: "not_maps",
        passed: !/google\.[^/]*\/maps|maps\.google\./i.test(data.url),
        message: /google\.[^/]*\/maps|maps\.google\./i.test(data.url)
          ? "Google Maps URLs are blocked in this sprint"
          : "URL is not Google Maps",
      },
    ];

    const passedCount = checks.filter((c) => c.passed).length;
    const score = Math.round((passedCount / checks.length) * 100);
    const passed = checks.every((c) => c.passed);

    return { passed, score, checks };
  }
}
