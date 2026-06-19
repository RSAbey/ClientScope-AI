import {
  GoogleGenerativeAI,
  GoogleGenerativeAIFetchError,
  SchemaType,
  type ResponseSchema,
} from "@google/generative-ai";

import type { GeminiProposal } from "@/types/proposal";

/** Highest free-tier daily quota among current Flash-Lite models. */
const GEMINI_MODEL = "gemini-2.5-flash-lite";

const proposalSchema: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    summary: {
      type: SchemaType.STRING,
      description: "A concise project summary for the client proposal",
    },
    features: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.STRING,
        description: "A single feature or deliverable",
      },
      description: "List of key features and deliverables",
    },
    timeline: {
      type: SchemaType.STRING,
      description:
        "Estimated project timeline with phases and durations in plain text",
    },
    cost: {
      type: SchemaType.STRING,
      description:
        "Cost estimate in Sri Lankan Rupees (LKR) with a brief breakdown",
    },
    stack: {
      type: SchemaType.STRING,
      description: "Recommended technology stack as a readable summary",
    },
  },
  required: ["summary", "features", "timeline", "cost", "stack"],
};

const SYSTEM_PROMPT = `You are an expert software project consultant writing professional client proposals.
Analyze the client's requirements and produce a clear, actionable proposal.
Use Sri Lankan Rupees (LKR) for all cost estimates.
Be specific and practical — avoid vague or generic filler.
Return only valid JSON matching the required schema.`;

export class GeminiQuotaExceededError extends Error {
  constructor(message = "Gemini API quota exceeded") {
    super(message);
    this.name = "GeminiQuotaExceededError";
  }
}

function isQuotaExceededError(error: unknown): boolean {
  if (error instanceof GoogleGenerativeAIFetchError && error.status === 429) {
    return true;
  }

  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    return (
      message.includes("429") ||
      message.includes("quota exceeded") ||
      message.includes("too many requests") ||
      message.includes("resource exhausted")
    );
  }

  return false;
}

function getGeminiApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  return apiKey;
}

function isGeminiProposal(value: unknown): value is GeminiProposal {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.summary === "string" &&
    Array.isArray(candidate.features) &&
    candidate.features.every((feature) => typeof feature === "string") &&
    typeof candidate.timeline === "string" &&
    typeof candidate.cost === "string" &&
    typeof candidate.stack === "string"
  );
}

export async function generateProposal(
  requirements: string
): Promise<GeminiProposal> {
  try {
    const genAI = new GoogleGenerativeAI(getGeminiApiKey());

    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: proposalSchema,
        temperature: 0.7,
      },
    });

    const result = await model.generateContent(
      `Client requirements:\n\n${requirements}`
    );

    const rawText = result.response.text();

    if (!rawText) {
      throw new Error("Gemini returned an empty response");
    }

    let parsed: unknown;

    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new Error("Gemini returned invalid JSON");
    }

    if (!isGeminiProposal(parsed)) {
      throw new Error("Gemini response did not match the expected schema");
    }

    return parsed;
  } catch (error) {
    if (isQuotaExceededError(error)) {
      throw new GeminiQuotaExceededError();
    }

    throw error;
  }
}
