import type { ExtractedRating } from "@/types/lead-extraction";
import {
  findByItemprop,
  flattenJsonLd,
  getJsonLdBlocks,
  stripTags,
} from "@/modules/lead-extraction/utils/dom";

/** Rating Extractor — AggregateRating from JSON-LD / microdata / text. */
export class RatingExtractor {
  static extract(html: string): ExtractedRating {
    const nodes = flattenJsonLd(getJsonLdBlocks(html));
    for (const node of nodes) {
      const agg = node.aggregateRating;
      if (agg && typeof agg === "object") {
        const a = agg as Record<string, unknown>;
        const rating = toNumber(a.ratingValue);
        const reviewCount = toNumber(a.reviewCount ?? a.ratingCount);
        if (rating != null) {
          return {
            rating: clampRating(rating),
            reviewCount,
            confidence: 0.92,
            source: "json-ld-aggregateRating",
          };
        }
      }
      if (typeof node.ratingValue === "string" || typeof node.ratingValue === "number") {
        const rating = toNumber(node.ratingValue);
        if (rating != null) {
          return {
            rating: clampRating(rating),
            reviewCount: toNumber(node.reviewCount),
            confidence: 0.8,
            source: "json-ld-ratingValue",
          };
        }
      }
    }

    const itemprop = findByItemprop(html, "ratingValue");
    if (itemprop[0]) {
      const rating = toNumber(itemprop[0]);
      if (rating != null) {
        return {
          rating: clampRating(rating),
          reviewCount: toNumber(findByItemprop(html, "reviewCount")[0]),
          confidence: 0.75,
          source: "microdata",
        };
      }
    }

    const text = stripTags(html);
    const m =
      text.match(/\b(\d(?:\.\d)?)\s*(?:\/\s*5|out of 5|stars?)\b/i) ||
      text.match(/\brating[:\s]+(\d(?:\.\d)?)\b/i);
    if (m?.[1]) {
      return {
        rating: clampRating(Number(m[1])),
        reviewCount: null,
        confidence: 0.4,
        source: "text-pattern",
      };
    }

    return { rating: null, reviewCount: null, confidence: 0, source: "none" };
  }
}

function toNumber(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v.replace(/,/g, "").trim());
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function clampRating(n: number): number {
  if (n > 5 && n <= 100) return Math.round((n / 20) * 10) / 10;
  return Math.min(5, Math.max(0, Math.round(n * 10) / 10));
}
