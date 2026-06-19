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

export interface GenerateProposalRequest {
  requirements: string;
}

export interface GenerateProposalResponse {
  proposal: Proposal;
}
