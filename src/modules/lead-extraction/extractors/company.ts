import type { ExtractedCompany } from "@/types/lead-extraction";
import {
  firstNonEmpty,
  flattenJsonLd,
  getJsonLdBlocks,
  getMeta,
  getTitle,
  jsonLdTypes,
  stripTags,
} from "@/modules/lead-extraction/utils/dom";

const ORG_TYPES = [
  "organization",
  "localbusiness",
  "corporation",
  "store",
  "restaurant",
  "hotel",
  "company",
  "place",
];

/** Company Extractor — name from JSON-LD, OG, title, headings. */
export class CompanyExtractor {
  static extract(html: string, pageTitle = ""): ExtractedCompany {
    const nodes = flattenJsonLd(getJsonLdBlocks(html));
    for (const node of nodes) {
      const types = jsonLdTypes(node);
      if (types.some((t) => ORG_TYPES.some((o) => t.includes(o)))) {
        const name = typeof node.name === "string" ? node.name.trim() : null;
        if (name) {
          return { companyName: cleanName(name), confidence: 0.92, source: "json-ld" };
        }
      }
    }

    const ogSite = getMeta(html, "og:site_name");
    if (ogSite) {
      return { companyName: cleanName(ogSite), confidence: 0.85, source: "og:site_name" };
    }

    const ogTitle = getMeta(html, "og:title");
    if (ogTitle) {
      return {
        companyName: cleanName(splitBrand(ogTitle)),
        confidence: 0.72,
        source: "og:title",
      };
    }

    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    if (h1) {
      const text = stripTags(h1[1]);
      if (text && text.length <= 120) {
        return { companyName: cleanName(text), confidence: 0.65, source: "h1" };
      }
    }

    const title = pageTitle || getTitle(html);
    if (title) {
      return {
        companyName: cleanName(splitBrand(title)),
        confidence: 0.55,
        source: "title",
      };
    }

    return { companyName: null, confidence: 0, source: "none" };
  }
}

function splitBrand(title: string): string {
  const parts = title.split(/\s+[|\-–—·•:]\s+/);
  return firstNonEmpty(...parts) || title;
}

function cleanName(name: string): string {
  return name
    .replace(/\s+/g, " ")
    .replace(/\b(home|welcome|official site|official website)\b/gi, "")
    .trim()
    .slice(0, 160);
}
