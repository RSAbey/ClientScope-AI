import { AddressExtractor } from "@/modules/lead-extraction/extractors/address";
import { BusinessCategoryExtractor } from "@/modules/lead-extraction/extractors/category";
import { CompanyExtractor } from "@/modules/lead-extraction/extractors/company";
import { ContactExtractor } from "@/modules/lead-extraction/extractors/contact";
import { EmailExtractor } from "@/modules/lead-extraction/extractors/email";
import { PhoneExtractor } from "@/modules/lead-extraction/extractors/phone";
import { RatingExtractor } from "@/modules/lead-extraction/extractors/rating";
import { SocialProfileExtractor } from "@/modules/lead-extraction/extractors/social";
import { WebsiteExtractor } from "@/modules/lead-extraction/extractors/website";
import { DataNormalizer } from "@/modules/lead-extraction/normalizer";
import { LeadScoringEngine } from "@/modules/lead-extraction/scoring";
import { getMeta, getTitle } from "@/modules/lead-extraction/utils/dom";
import type {
  FieldConfidence,
  LeadExtractionInput,
  LeadExtractionResult,
} from "@/types/lead-extraction";

/**
 * Universal Extractor — orchestrates reusable DOM parsers for any website.
 * No AI. No site-specific hardcoding (including Google Maps).
 */
export class UniversalExtractor {
  static extract(input: LeadExtractionInput): LeadExtractionResult {
    const html = input.html || "";
    const pageUrl = input.pageUrl || "";
    const pageTitle = input.pageTitle || getTitle(html);

    const company = CompanyExtractor.extract(html, pageTitle);
    const contact = ContactExtractor.extract(html);
    const address = AddressExtractor.extract(html);
    const phone = PhoneExtractor.extract(html);
    const email = EmailExtractor.extract(html);
    const website = WebsiteExtractor.extract(html, pageUrl);
    const social = SocialProfileExtractor.extract(html, pageUrl);
    const category = BusinessCategoryExtractor.extract(html, pageTitle);
    const rating = RatingExtractor.extract(html);

    const description =
      getMeta(html, "description") ||
      getMeta(html, "og:description") ||
      null;

    const draft: LeadExtractionResult = {
      companyName: company.companyName,
      industry: category.industry,
      phone: phone.primary,
      email: email.primary,
      website: website.website,
      address: address.address,
      location: address.location,
      country: address.country,
      socialLinks: social.profiles,
      rating: rating.rating,
      businessDescription: description?.slice(0, 500) ?? null,
      recommendedServices: [],
      leadScore: 0,
      confidence: 0,
      contactName: contact.contactName,
      fieldConfidences: [],
      raw: {
        company,
        contact,
        address,
        phone,
        email,
        website,
        social,
        category,
        rating,
      },
    };

    const normalized = DataNormalizer.normalize(draft);
    normalized.recommendedServices = LeadScoringEngine.recommendServices(normalized);
    normalized.leadScore = LeadScoringEngine.score(normalized);
    normalized.fieldConfidences = buildFieldConfidences(normalized);
    normalized.confidence = LeadScoringEngine.overallConfidence(normalized.fieldConfidences);

    return normalized;
  }
}

function buildFieldConfidences(result: LeadExtractionResult): FieldConfidence[] {
  const r = result.raw;
  return [
    {
      field: "companyName",
      value: result.companyName,
      confidence: r.company.confidence,
      source: r.company.source,
    },
    {
      field: "industry",
      value: result.industry,
      confidence: r.category.confidence,
      source: r.category.source,
    },
    {
      field: "phone",
      value: result.phone,
      confidence: r.phone.confidence,
      source: r.phone.source,
    },
    {
      field: "email",
      value: result.email,
      confidence: r.email.confidence,
      source: r.email.source,
    },
    {
      field: "website",
      value: result.website,
      confidence: r.website.confidence,
      source: r.website.source,
    },
    {
      field: "address",
      value: result.address,
      confidence: r.address.confidence,
      source: r.address.source,
    },
    {
      field: "socialLinks",
      value: result.socialLinks,
      confidence: r.social.confidence,
      source: r.social.source,
    },
    {
      field: "rating",
      value: result.rating,
      confidence: r.rating.confidence,
      source: r.rating.source,
    },
    {
      field: "contactName",
      value: result.contactName,
      confidence: r.contact.confidence,
      source: r.contact.source,
    },
  ];
}
