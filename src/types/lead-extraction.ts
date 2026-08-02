/** Sprint 07 — Universal Lead Extraction Engine (DOM parsing only, any website). */

export interface BrowserMetadata {
  userAgent?: string | null;
  viewport?: string | null;
  language?: string | null;
  adapterName?: string | null;
  sessionId?: string | null;
}

export interface LeadExtractionInput {
  html: string;
  pageUrl: string;
  pageTitle: string;
  browserMetadata?: BrowserMetadata | null;
}

export interface FieldConfidence {
  field: string;
  value: unknown;
  confidence: number;
  source: string;
}

export interface ExtractedCompany {
  companyName: string | null;
  confidence: number;
  source: string;
}

export interface ExtractedContact {
  contactName: string | null;
  jobTitle: string | null;
  confidence: number;
  source: string;
}

export interface ExtractedAddress {
  address: string | null;
  location: string | null;
  country: string | null;
  confidence: number;
  source: string;
}

export interface ExtractedPhone {
  phones: string[];
  primary: string | null;
  confidence: number;
  source: string;
}

export interface ExtractedEmail {
  emails: string[];
  primary: string | null;
  confidence: number;
  source: string;
}

export interface ExtractedWebsite {
  website: string | null;
  confidence: number;
  source: string;
}

export interface ExtractedSocial {
  profiles: { network: string; url: string }[];
  confidence: number;
  source: string;
}

export interface ExtractedCategory {
  industry: string | null;
  categories: string[];
  confidence: number;
  source: string;
}

export interface ExtractedRating {
  rating: number | null;
  reviewCount: number | null;
  confidence: number;
  source: string;
}

export interface LeadExtractionResult {
  companyName: string | null;
  industry: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  location: string | null;
  country: string | null;
  socialLinks: { network: string; url: string }[];
  rating: number | null;
  businessDescription: string | null;
  recommendedServices: string[];
  leadScore: number;
  confidence: number;
  contactName: string | null;
  fieldConfidences: FieldConfidence[];
  raw: {
    company: ExtractedCompany;
    contact: ExtractedContact;
    address: ExtractedAddress;
    phone: ExtractedPhone;
    email: ExtractedEmail;
    website: ExtractedWebsite;
    social: ExtractedSocial;
    category: ExtractedCategory;
    rating: ExtractedRating;
  };
}

export interface ExtractionValidationCheck {
  name: string;
  passed: boolean;
  message: string;
}

export interface ExtractionValidationResult {
  passed: boolean;
  score: number;
  checks: ExtractionValidationCheck[];
}

export interface DuplicateMatch {
  existingId: string;
  companyName: string;
  reason: string;
  similarity: number;
}

export type ExtractionRunStatus = "idle" | "running" | "completed" | "failed";

export interface LeadExtractionRun {
  id: string;
  status: ExtractionRunStatus;
  input: {
    pageUrl: string;
    pageTitle: string;
    htmlLength: number;
    sourceMode: "html" | "url";
    browserMetadata: BrowserMetadata | null;
  };
  result: LeadExtractionResult | null;
  validation: ExtractionValidationResult | null;
  duplicates: DuplicateMatch[];
  structuredJson: Record<string, unknown> | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}
