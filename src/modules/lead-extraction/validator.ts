import type {
  ExtractionValidationResult,
  LeadExtractionResult,
} from "@/types/lead-extraction";

/** Structural validation of an extracted lead (no AI). */
export class ExtractionValidator {
  static validate(result: LeadExtractionResult): ExtractionValidationResult {
    const checks = [
      {
        name: "has_company",
        passed: Boolean(result.companyName),
        message: result.companyName
          ? `Company: ${result.companyName}`
          : "Company name missing",
      },
      {
        name: "has_contact_channel",
        passed: Boolean(result.phone || result.email || result.website),
        message:
          result.phone || result.email || result.website
            ? "At least one contact channel found"
            : "No phone, email, or website",
      },
      {
        name: "confidence_threshold",
        passed: result.confidence >= 25,
        message: `Overall confidence ${result.confidence}`,
      },
      {
        name: "lead_score_range",
        passed: result.leadScore >= 0 && result.leadScore <= 100,
        message: `Lead score ${result.leadScore}`,
      },
      {
        name: "email_format",
        passed: !result.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email),
        message: result.email ? `Email ${result.email}` : "Email not present (ok)",
      },
      {
        name: "website_format",
        passed: !result.website || /^https?:\/\//i.test(result.website),
        message: result.website ? `Website ${result.website}` : "Website not present (ok)",
      },
    ];

    const passedCount = checks.filter((c) => c.passed).length;
    return {
      passed: checks.every((c) => c.passed),
      score: Math.round((passedCount / checks.length) * 100),
      checks,
    };
  }
}
