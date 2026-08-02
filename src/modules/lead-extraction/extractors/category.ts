import type { ExtractedCategory } from "@/types/lead-extraction";
import {
  flattenJsonLd,
  getJsonLdBlocks,
  getMeta,
  jsonLdTypes,
  stripTags,
  uniq,
} from "@/modules/lead-extraction/utils/dom";

const KEYWORD_INDUSTRIES: { industry: string; pattern: RegExp }[] = [
  { industry: "Hospitality", pattern: /\b(hotel|resort|hospitality|guesthouse|inn)\b/i },
  { industry: "Restaurant", pattern: /\b(restaurant|cafe|bistro|dining|food)\b/i },
  { industry: "Technology", pattern: /\b(software|saas|technology|it services|cloud|ai)\b/i },
  { industry: "Healthcare", pattern: /\b(hospital|clinic|medical|healthcare|dental)\b/i },
  { industry: "Education", pattern: /\b(school|university|college|education|academy)\b/i },
  { industry: "Real Estate", pattern: /\b(real estate|property|realty|housing)\b/i },
  { industry: "Retail", pattern: /\b(retail|store|shop|ecommerce|e-commerce)\b/i },
  { industry: "Manufacturing", pattern: /\b(manufactur|factory|industrial)\b/i },
  { industry: "Finance", pattern: /\b(bank|finance|insurance|fintech|accounting)\b/i },
  { industry: "Legal", pattern: /\b(law firm|attorney|legal services|lawyer)\b/i },
  { industry: "Construction", pattern: /\b(construction|contractor|builder|architecture)\b/i },
  { industry: "Travel", pattern: /\b(travel|tourism|tour|airline)\b/i },
];

/** Business Category Extractor — industry from schema, meta keywords, heuristics. */
export class BusinessCategoryExtractor {
  static extract(html: string, pageTitle = ""): ExtractedCategory {
    const categories: string[] = [];
    const nodes = flattenJsonLd(getJsonLdBlocks(html));

    for (const node of nodes) {
      if (typeof node.industry === "string") categories.push(node.industry);
      if (typeof node.category === "string") categories.push(node.category);
      if (Array.isArray(node.category)) {
        for (const c of node.category) if (typeof c === "string") categories.push(c);
      }
      const types = jsonLdTypes(node).filter(
        (t) => !["organization", "webpage", "website", "thing", "breadcrumblist"].includes(t)
      );
      categories.push(...types.map(humanizeType));
    }

    const keywords = getMeta(html, "keywords");
    if (keywords) {
      categories.push(
        ...keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean)
          .slice(0, 8)
      );
    }

    const ogType = getMeta(html, "og:type");
    if (ogType && !/website|article/i.test(ogType)) categories.push(ogType);

    const unique = uniq(categories).slice(0, 12);
    let industry = unique[0] ?? null;
    let confidence = unique.length ? 0.75 : 0;
    let source = unique.length ? "schema/meta" : "none";

    if (!industry) {
      const blob = `${pageTitle} ${getMeta(html, "description") || ""} ${stripTags(html).slice(0, 4000)}`;
      for (const row of KEYWORD_INDUSTRIES) {
        if (row.pattern.test(blob)) {
          industry = row.industry;
          confidence = 0.5;
          source = "keyword-heuristic";
          unique.push(row.industry);
          break;
        }
      }
    }

    return {
      industry,
      categories: uniq(unique),
      confidence,
      source,
    };
  }
}

function humanizeType(t: string): string {
  return t
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^local\s*/i, "")
    .trim();
}
