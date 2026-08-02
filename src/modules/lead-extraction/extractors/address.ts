import type { ExtractedAddress } from "@/types/lead-extraction";
import {
  findByItemprop,
  flattenJsonLd,
  getJsonLdBlocks,
  jsonLdTypes,
  stripTags,
} from "@/modules/lead-extraction/utils/dom";

/** Address Extractor — postal / street addresses from schema and microdata. */
export class AddressExtractor {
  static extract(html: string): ExtractedAddress {
    const nodes = flattenJsonLd(getJsonLdBlocks(html));
    for (const node of nodes) {
      const addr = node.address;
      if (addr && typeof addr === "object") {
        const a = addr as Record<string, unknown>;
        const formatted = formatPostal(a);
        if (formatted) {
          return {
            address: formatted,
            location: stringOrNull(a.addressLocality) || stringOrNull(a.addressRegion),
            country: stringOrNull(a.addressCountry),
            confidence: 0.9,
            source: "json-ld-address",
          };
        }
      }
      if (typeof addr === "string" && addr.trim().length > 8) {
        return {
          address: addr.trim().slice(0, 300),
          location: null,
          country: null,
          confidence: 0.75,
          source: "json-ld-address-string",
        };
      }

      if (jsonLdTypes(node).some((t) => t.includes("postaladdress"))) {
        const formatted = formatPostal(node);
        if (formatted) {
          return {
            address: formatted,
            location: stringOrNull(node.addressLocality),
            country: stringOrNull(node.addressCountry),
            confidence: 0.88,
            source: "json-ld-postal",
          };
        }
      }
    }

    const itemprop = findByItemprop(html, "streetAddress");
    if (itemprop[0]) {
      const locality = findByItemprop(html, "addressLocality")[0] ?? null;
      const country = findByItemprop(html, "addressCountry")[0] ?? null;
      return {
        address: [itemprop[0], locality, country].filter(Boolean).join(", ").slice(0, 300),
        location: locality,
        country,
        confidence: 0.7,
        source: "microdata",
      };
    }

    const text = stripTags(html);
    const postal =
      text.match(
        /\b\d{1,5}\s+[A-Za-z0-9.'\- ]{3,40},\s*[A-Za-z.'\- ]{2,40}(?:,\s*[A-Za-z.'\- ]{2,40})?\b/
      ) ||
      text.match(
        /\b(?:No\.?\s*)?\d{1,4}[A-Za-z]?\s+[A-Za-z][A-Za-z0-9.'\- ]{4,50}(?:Road|Rd|Street|St|Avenue|Ave|Lane|Ln|Boulevard|Blvd)\b[^.]{0,80}/i
      );
    if (postal?.[0]) {
      return {
        address: postal[0].trim().slice(0, 300),
        location: null,
        country: null,
        confidence: 0.45,
        source: "text-pattern",
      };
    }

    return {
      address: null,
      location: null,
      country: null,
      confidence: 0,
      source: "none",
    };
  }
}

function stringOrNull(v: unknown): string | null {
  if (typeof v === "string" && v.trim()) return v.trim();
  if (v && typeof v === "object" && "name" in v) {
    const name = (v as { name?: unknown }).name;
    if (typeof name === "string") return name.trim();
  }
  return null;
}

function formatPostal(a: Record<string, unknown>): string | null {
  const parts = [
    stringOrNull(a.streetAddress),
    stringOrNull(a.addressLocality),
    stringOrNull(a.addressRegion),
    stringOrNull(a.postalCode),
    stringOrNull(a.addressCountry),
  ].filter(Boolean);
  return parts.length ? parts.join(", ").slice(0, 300) : null;
}
