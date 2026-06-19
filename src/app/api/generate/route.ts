import { NextResponse } from "next/server";

import { generateProposal, GeminiQuotaExceededError } from "@/lib/gemini";
import { generateMockProposal } from "@/lib/mock-proposal";
import type {
  GenerateProposalErrorResponse,
  GenerateProposalRequest,
  GenerateProposalResponse,
} from "@/types/proposal";

const MAX_REQUIREMENTS_LENGTH = 10_000;

function errorResponse(
  message: string,
  status: number
): NextResponse<GenerateProposalErrorResponse> {
  return NextResponse.json({ error: message }, { status });
}

/**
 * POST /api/generate
 * Body: { requirements: string }
 * Returns structured proposal JSON from Gemini AI.
 */
export async function POST(
  request: Request
): Promise<
  NextResponse<GenerateProposalResponse | GenerateProposalErrorResponse>
> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON in request body", 400);
  }

  if (!body || typeof body !== "object") {
    return errorResponse("Request body must be a JSON object", 400);
  }

  const { requirements } = body as Partial<GenerateProposalRequest>;

  if (typeof requirements !== "string") {
    return errorResponse(
      'Missing or invalid "requirements" field — expected a string',
      400
    );
  }

  const trimmedRequirements = requirements.trim();

  if (!trimmedRequirements) {
    return errorResponse("Requirements text cannot be empty", 400);
  }

  if (trimmedRequirements.length > MAX_REQUIREMENTS_LENGTH) {
    return errorResponse(
      `Requirements text exceeds the ${MAX_REQUIREMENTS_LENGTH.toLocaleString()} character limit`,
      400
    );
  }

  if (!process.env.GEMINI_API_KEY?.trim()) {
    console.error("[api/generate] GEMINI_API_KEY is not configured");
    return errorResponse(
      "AI service is not configured. Please contact the administrator.",
      503
    );
  }

  try {
    const proposal = await generateProposal(trimmedRequirements);

    return NextResponse.json({ proposal });
  } catch (error) {
    if (error instanceof GeminiQuotaExceededError) {
      console.warn(
        "[api/generate] Gemini quota exceeded — serving template fallback proposal"
      );
      const proposal = generateMockProposal(trimmedRequirements);
      return NextResponse.json({ proposal });
    }

    const message =
      error instanceof Error ? error.message : "Unknown error occurred";

    if (message === "GEMINI_API_KEY is not configured") {
      console.error("[api/generate] GEMINI_API_KEY is not configured");
      return errorResponse(
        "AI service is not configured. Please contact the administrator.",
        503
      );
    }

    console.error("[api/generate] Gemini request failed:", message);

    return errorResponse(
      "Failed to generate proposal. Please try again later.",
      502
    );
  }
}

export async function GET(): Promise<
  NextResponse<GenerateProposalErrorResponse>
> {
  return errorResponse("Method not allowed. Use POST.", 405);
}
