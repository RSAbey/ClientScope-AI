import type { DuplicateMatch, LeadExtractionResult } from "@/types/lead-extraction";

/** Duplicate Detector — fuzzy match against prior extractions / candidates. */
export class DuplicateDetector {
  static findDuplicates(
    lead: LeadExtractionResult,
    existing: Array<{ id: string; companyName: string; email?: string | null; website?: string | null; phone?: string | null }>
  ): DuplicateMatch[] {
    const matches: DuplicateMatch[] = [];

    for (const row of existing) {
      if (lead.email && row.email && lead.email.toLowerCase() === row.email.toLowerCase()) {
        matches.push({
          existingId: row.id,
          companyName: row.companyName,
          reason: "exact email",
          similarity: 1,
        });
        continue;
      }

      if (lead.website && row.website && sameHost(lead.website, row.website)) {
        matches.push({
          existingId: row.id,
          companyName: row.companyName,
          reason: "same website host",
          similarity: 0.95,
        });
        continue;
      }

      if (lead.phone && row.phone && digits(lead.phone) === digits(row.phone) && digits(lead.phone).length >= 7) {
        matches.push({
          existingId: row.id,
          companyName: row.companyName,
          reason: "same phone digits",
          similarity: 0.9,
        });
        continue;
      }

      if (lead.companyName && row.companyName) {
        const sim = nameSimilarity(lead.companyName, row.companyName);
        if (sim >= 0.86) {
          matches.push({
            existingId: row.id,
            companyName: row.companyName,
            reason: "similar company name",
            similarity: sim,
          });
        }
      }
    }

    return matches
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 10);
  }
}

function digits(v: string): string {
  return v.replace(/\D/g, "");
}

function sameHost(a: string, b: string): boolean {
  try {
    return new URL(a).host.replace(/^www\./, "") === new URL(b).host.replace(/^www\./, "");
  } catch {
    return a === b;
  }
}

function nameSimilarity(a: string, b: string): number {
  const na = normalizeName(a);
  const nb = normalizeName(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) return 0.92;
  const ta = new Set(na.split(" "));
  const tb = new Set(nb.split(" "));
  let inter = 0;
  for (const t of ta) if (tb.has(t)) inter += 1;
  const union = ta.size + tb.size - inter;
  return union ? inter / union : 0;
}

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(ltd|llc|inc|pvt|private|limited|co|company|plc)\b/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
