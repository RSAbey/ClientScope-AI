import type { ExtractedContact } from "@/types/lead-extraction";
import {
  flattenJsonLd,
  getJsonLdBlocks,
  jsonLdTypes,
  stripTags,
} from "@/modules/lead-extraction/utils/dom";

/** Contact Extractor — person names / roles from schema.org Person & page text. */
export class ContactExtractor {
  static extract(html: string): ExtractedContact {
    const nodes = flattenJsonLd(getJsonLdBlocks(html));
    for (const node of nodes) {
      const types = jsonLdTypes(node);
      if (types.some((t) => t.includes("person"))) {
        const name = typeof node.name === "string" ? node.name.trim() : null;
        const jobTitle =
          typeof node.jobTitle === "string"
            ? node.jobTitle.trim()
            : typeof node.title === "string"
              ? node.title.trim()
              : null;
        if (name) {
          return {
            contactName: name.slice(0, 120),
            jobTitle: jobTitle?.slice(0, 120) ?? null,
            confidence: 0.88,
            source: "json-ld-person",
          };
        }
      }

      const employee = node.employee ?? node.founder ?? node.contactPoint;
      const person = Array.isArray(employee) ? employee[0] : employee;
      if (person && typeof person === "object") {
        const p = person as Record<string, unknown>;
        if (typeof p.name === "string" && p.name.trim()) {
          return {
            contactName: p.name.trim().slice(0, 120),
            jobTitle: typeof p.jobTitle === "string" ? p.jobTitle.trim() : null,
            confidence: 0.8,
            source: "json-ld-related",
          };
        }
      }
    }

    const patterns = [
      /(?:contact|reach)\s+(?:us|me)?\s*[:\-]?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})/i,
      /(?:ceo|founder|director|manager)\s*[:\-]?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})/i,
    ];
    const text = stripTags(html).slice(0, 8000);
    for (const pattern of patterns) {
      const m = text.match(pattern);
      if (m?.[1]) {
        return {
          contactName: m[1].trim(),
          jobTitle: null,
          confidence: 0.4,
          source: "text-pattern",
        };
      }
    }

    return {
      contactName: null,
      jobTitle: null,
      confidence: 0,
      source: "none",
    };
  }
}
