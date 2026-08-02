import { z } from "zod";

export const researchJobInputSchema = z.object({
  title: z.string().min(2).max(160).default("URL Research"),
  targetUrl: z.string().url("Enter a valid URL"),
  notes: z.string().max(500).optional().nullable(),
});

export type ResearchJobInputSchema = z.infer<typeof researchJobInputSchema>;
