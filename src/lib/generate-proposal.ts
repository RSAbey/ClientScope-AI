import type {
  GeminiProposal,
  GenerateProposalErrorResponse,
  GenerateProposalRequest,
  GenerateProposalResponse,
} from "@/types/proposal";

export class GenerateProposalError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "GenerateProposalError";
    this.status = status;
  }
}

export async function fetchProposal(
  requirements: string
): Promise<GeminiProposal> {
  const payload: GenerateProposalRequest = { requirements };

  let response: Response;

  try {
    response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new GenerateProposalError(
      "Unable to reach the server. Check your connection and try again.",
      0
    );
  }

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new GenerateProposalError(
      "Received an invalid response from the server.",
      response.status
    );
  }

  if (!response.ok) {
    const errorBody = data as GenerateProposalErrorResponse;
    throw new GenerateProposalError(
      errorBody.error ?? "Failed to generate proposal. Please try again.",
      response.status
    );
  }

  const successBody = data as GenerateProposalResponse;

  if (!successBody.proposal) {
    throw new GenerateProposalError(
      "Received an incomplete response from the server.",
      response.status
    );
  }

  return successBody.proposal;
}
