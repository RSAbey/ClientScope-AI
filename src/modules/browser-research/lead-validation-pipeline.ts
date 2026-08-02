import { VALIDATION_CHECK_LABELS } from "@/constants/browser-research";
import { BrowserEventBus } from "@/modules/browser-research/events";
import { getBrowserStore } from "@/modules/browser-research/store";
import { VALIDATION_CHECKS } from "@/types/browser-research";
import type {
  LeadValidationRun,
  ValidationCheck,
  ValidationResult,
} from "@/types/browser-research";

export type LeadValidationInput = {
  leadId?: string | null;
  companyName: string;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  rating?: number | null;
  industry?: string | null;
};

function runCheck(
  check: ValidationCheck,
  input: LeadValidationInput
): ValidationResult {
  switch (check) {
    case "required_fields": {
      const passed = Boolean(input.companyName?.trim());
      return {
        check,
        passed,
        message: passed
          ? "Company name present"
          : "Company name is required",
        scoreDelta: passed ? 10 : -20,
      };
    }
    case "phone_format": {
      if (!input.phone) {
        return {
          check,
          passed: true,
          message: "Phone not provided — skipped",
          scoreDelta: 0,
        };
      }
      const passed = /[\d+][\d\s()-]{6,}/.test(input.phone);
      return {
        check,
        passed,
        message: passed ? "Phone format looks valid" : "Phone format invalid",
        scoreDelta: passed ? 8 : -5,
      };
    }
    case "email_format": {
      if (!input.email) {
        return {
          check,
          passed: true,
          message: "Email not provided — skipped",
          scoreDelta: 0,
        };
      }
      const passed = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email);
      return {
        check,
        passed,
        message: passed ? "Email format looks valid" : "Email format invalid",
        scoreDelta: passed ? 8 : -5,
      };
    }
    case "website_reachable":
      return {
        check,
        passed: true,
        message: input.website
          ? "Reachability check stubbed (no network probe)"
          : "Website not provided — stub pass",
        scoreDelta: input.website ? 5 : 0,
      };
    case "duplicate_company":
      return {
        check,
        passed: true,
        message: "Duplicate check stubbed — CRM lookup pending",
        scoreDelta: 5,
      };
    case "geo_match":
      return {
        check,
        passed: true,
        message: "Geo match stubbed",
        scoreDelta: 5,
      };
    case "rating_threshold": {
      if (input.rating == null) {
        return {
          check,
          passed: true,
          message: "Rating not provided — skipped",
          scoreDelta: 0,
        };
      }
      const passed = input.rating >= 3;
      return {
        check,
        passed,
        message: passed
          ? `Rating ${input.rating} meets threshold`
          : `Rating ${input.rating} below threshold`,
        scoreDelta: passed ? 10 : -10,
      };
    }
    case "industry_match":
      return {
        check,
        passed: true,
        message: input.industry
          ? `Industry recorded: ${input.industry}`
          : "Industry not provided — stub pass",
        scoreDelta: input.industry ? 5 : 0,
      };
    default:
      return {
        check,
        passed: true,
        message: `${VALIDATION_CHECK_LABELS[check]} stub`,
        scoreDelta: 0,
      };
  }
}

/**
 * Lead Validation Pipeline — pure rule stubs for future enrichment.
 */
export class LeadValidationPipeline {
  static list(): LeadValidationRun[] {
    return [...getBrowserStore().validationRuns].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
    );
  }

  static async validate(input: LeadValidationInput): Promise<LeadValidationRun> {
    const store = getBrowserStore();
    const stamp = store.stamp();
    const run: LeadValidationRun = {
      id: store.createId("val"),
      leadId: input.leadId ?? null,
      companyName: input.companyName,
      status: "running",
      results: [],
      totalScore: 50,
      createdAt: stamp,
      updatedAt: stamp,
      completedAt: null,
    };
    store.validationRuns.unshift(run);

    BrowserEventBus.emit({
      type: "validation.started",
      message: `Validation started for ${input.companyName}`,
      payload: { validationId: run.id, leadId: run.leadId },
    });

    for (const check of VALIDATION_CHECKS) {
      const result = runCheck(check, input);
      run.results.push(result);
      run.totalScore = Math.max(0, Math.min(100, run.totalScore + result.scoreDelta));
    }

    const failed = run.results.filter((r) => !r.passed);
    run.status = failed.length > 0 ? "failed" : "passed";
    run.completedAt = store.stamp();
    run.updatedAt = run.completedAt;

    BrowserEventBus.emit({
      type: run.status === "passed" ? "validation.passed" : "validation.failed",
      level: run.status === "passed" ? "info" : "warn",
      message: `Validation ${run.status} for ${input.companyName} (score ${run.totalScore})`,
      payload: {
        validationId: run.id,
        failed: failed.map((f) => f.check),
        totalScore: run.totalScore,
      },
    });

    return run;
  }
}
