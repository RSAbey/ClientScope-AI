import type { LeadExtractionResult } from "@/types/lead-extraction";

/** Data Normalizer — clean and standardize extracted lead fields. */
export class DataNormalizer {
  static normalize(lead: LeadExtractionResult): LeadExtractionResult {
    return {
      ...lead,
      companyName: cleanText(lead.companyName, 160),
      industry: cleanText(lead.industry, 80),
      phone: normalizePhone(lead.phone),
      email: lead.email ? lead.email.trim().toLowerCase() : null,
      website: normalizeUrl(lead.website),
      address: cleanText(lead.address, 300),
      location: cleanText(lead.location, 120),
      country: cleanText(lead.country, 80),
      businessDescription: cleanText(lead.businessDescription, 500),
      contactName: cleanText(lead.contactName, 120),
      socialLinks: lead.socialLinks.map((s) => ({
        network: s.network.toLowerCase(),
        url: normalizeUrl(s.url) || s.url,
      })),
      rating:
        lead.rating == null
          ? null
          : Math.min(5, Math.max(0, Math.round(lead.rating * 10) / 10)),
    };
  }
}

function cleanText(value: string | null, max: number): string | null {
  if (!value) return null;
  const cleaned = value.replace(/\s+/g, " ").trim();
  return cleaned ? cleaned.slice(0, max) : null;
}

function normalizePhone(phone: string | null): string | null {
  if (!phone) return null;
  const cleaned = phone.replace(/[^\d+extx.\-\s()]/gi, "").replace(/\s+/g, " ").trim();
  return cleaned || null;
}

function normalizeUrl(url: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.startsWith("http") ? url : `https://${url}`);
    u.hash = "";
    return u.toString();
  } catch {
    return url.trim() || null;
  }
}
