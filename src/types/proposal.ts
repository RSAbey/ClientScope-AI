export interface Proposal {
  projectSummary: string;
  features: string[];
  timeline: {
    phase: string;
    duration: string;
    description: string;
  }[];
  costEstimate: {
    item: string;
    amountLKR: number;
    description: string;
  }[];
  totalCostLKR: number;
  techStack: {
    category: string;
    technologies: string[];
  }[];
}

/** Structured proposal returned by the Gemini API route (Phase 2). */
export interface GeminiProposal {
  summary: string;
  features: string[];
  timeline: string;
  cost: string;
  stack: string;
}

export interface GenerateProposalRequest {
  requirements: string;
}

export interface GenerateProposalResponse {
  proposal: GeminiProposal;
}

export interface GenerateProposalErrorResponse {
  error: string;
}
