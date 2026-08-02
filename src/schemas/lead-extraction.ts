import { z } from "zod";

export const leadExtractionHtmlInputSchema = z.object({
  pageUrl: z.string().url().or(z.literal("")).optional().default(""),
  pageTitle: z.string().max(300).optional().default(""),
  html: z.string().min(20, "Paste page HTML (at least 20 characters)"),
});

export const leadExtractionUrlInputSchema = z.object({
  targetUrl: z.string().url("Enter a valid URL"),
});

export type LeadExtractionHtmlInput = z.infer<typeof leadExtractionHtmlInputSchema>;
export type LeadExtractionUrlInput = z.infer<typeof leadExtractionUrlInputSchema>;
