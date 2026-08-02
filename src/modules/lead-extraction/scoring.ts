import type { FieldConfidence, LeadExtractionResult } from "@/types/lead-extraction";

/** Lead Scoring Engine — rule-based completeness + quality score (no AI). */
export class LeadScoringEngine {
  static score(lead: LeadExtractionResult): number {
    let score = 0;
    if (lead.companyName) score += 20;
    if (lead.phone) score += 15;
    if (lead.email) score += 15;
    if (lead.website) score += 10;
    if (lead.address) score += 10;
    if (lead.industry) score += 8;
    if (lead.socialLinks.length) score += Math.min(10, lead.socialLinks.length * 3);
    if (lead.rating != null) score += 7;
    if (lead.businessDescription) score += 5;
    if (lead.contactName) score += 5;

    if (lead.rating != null && lead.rating >= 4) score += 5;
    if (lead.email && lead.phone) score += 5;

    return Math.min(100, Math.round(score));
  }

  static overallConfidence(fields: FieldConfidence[]): number {
    const present = fields.filter((f) => {
      if (f.value == null) return false;
      if (typeof f.value === "string") return f.value.trim().length > 0;
      if (Array.isArray(f.value)) return f.value.length > 0;
      return true;
    });
    if (!present.length) return 0;
    const avg =
      present.reduce((sum, f) => sum + f.confidence, 0) / present.length;
    const coverage = present.length / Math.max(fields.length, 1);
    return Math.round(avg * coverage * 100);
  }

  static recommendServices(lead: LeadExtractionResult): string[] {
    const services: string[] = [];
    const industry = (lead.industry || "").toLowerCase();
    const desc = `${lead.businessDescription || ""} ${lead.companyName || ""}`.toLowerCase();

    if (/hotel|hospitality|resort|travel|tourism/.test(industry + desc)) {
      services.push("Hotel Booking Engine", "Website Redesign", "Digital Marketing");
    } else if (/restaurant|cafe|food/.test(industry + desc)) {
      services.push("Online Ordering System", "POS Integration", "Local SEO");
    } else if (/tech|software|saas|it /.test(industry + desc)) {
      services.push("Custom Software Development", "Cloud Migration", "AI Automation");
    } else if (/health|clinic|hospital|dental/.test(industry + desc)) {
      services.push("Patient Portal", "Appointment System", "HIPAA-ready Website");
    } else if (/real estate|property/.test(industry + desc)) {
      services.push("Property Listing Platform", "CRM Integration", "Lead Capture Funnels");
    } else if (/retail|shop|ecommerce|e-commerce/.test(industry + desc)) {
      services.push("E-commerce Platform", "Inventory System", "Performance Marketing");
    } else {
      services.push("Business Website", "CRM Setup", "Lead Generation System");
    }

    if (!lead.website || /coming soon/i.test(lead.businessDescription || "")) {
      services.unshift("Professional Website Build");
    }
    if (!lead.email && !lead.phone) {
      services.push("Online Presence Audit");
    }

    return Array.from(new Set(services)).slice(0, 5);
  }
}
