import type { ExtractedPhone } from "@/types/lead-extraction";
import {
  flattenJsonLd,
  getJsonLdBlocks,
  matchAll,
  stripTags,
  uniq,
} from "@/modules/lead-extraction/utils/dom";

const PHONE_RE =
  /(?:\+?\d{1,3}[\s\-.]?)?(?:\(?\d{2,4}\)?[\s\-.]?)?\d{3,4}[\s\-.]?\d{3,4}(?:\s?(?:ext|x)\.?\s?\d{1,5})?/gi;

/** Phone Extractor — tel: links, JSON-LD telephone, visible text. */
export class PhoneExtractor {
  static extract(html: string): ExtractedPhone {
    const phones: string[] = [];

    const telLinks = html.matchAll(/href\s*=\s*["']tel:([^"']+)["']/gi);
    for (const m of telLinks) {
      phones.push(normalizePhone(m[1]));
    }

    const nodes = flattenJsonLd(getJsonLdBlocks(html));
    for (const node of nodes) {
      const tel = node.telephone ?? node.phone;
      if (typeof tel === "string") phones.push(normalizePhone(tel));
      if (Array.isArray(tel)) {
        for (const t of tel) if (typeof t === "string") phones.push(normalizePhone(t));
      }
    }

    const text = stripTags(html);
    for (const raw of matchAll(text, PHONE_RE)) {
      const n = normalizePhone(raw);
      if (isPlausiblePhone(n)) phones.push(n);
    }

    const unique = uniq(phones).filter(isPlausiblePhone).slice(0, 10);
    return {
      phones: unique,
      primary: unique[0] ?? null,
      confidence: unique.length
        ? telLinksCount(html) > 0 || hasJsonLdPhone(nodes)
          ? 0.9
          : 0.55
        : 0,
      source: unique.length
        ? telLinksCount(html) > 0
          ? "tel-link"
          : hasJsonLdPhone(nodes)
            ? "json-ld"
            : "text"
        : "none",
    };
  }
}

function normalizePhone(raw: string): string {
  return raw.replace(/[^\d+extx.\-\s()]/gi, "").replace(/\s+/g, " ").trim();
}

function isPlausiblePhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

function telLinksCount(html: string): number {
  return (html.match(/href\s*=\s*["']tel:/gi) || []).length;
}

function hasJsonLdPhone(nodes: Record<string, unknown>[]): boolean {
  return nodes.some((n) => typeof n.telephone === "string" || typeof n.phone === "string");
}
