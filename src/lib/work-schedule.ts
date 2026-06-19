import type { GeminiProposal } from "@/types/proposal";
import type { WorkSchedule, WorkScheduleRow } from "@/types/work-schedule";

type ParsedPhase = {
  phase: string;
  duration: string;
  description: string;
};

const DEFAULT_SCHEDULE: Omit<WorkScheduleRow, "tasks">[] = [
  {
    phase: "Phase 1: Discovery & Planning",
    estimatedDuration: "1 week",
    dependencies: "None",
  },
  {
    phase: "Phase 2: UI/UX Design",
    estimatedDuration: "1–2 weeks",
    dependencies: "Phase 1",
  },
  {
    phase: "Phase 3: Core Development",
    estimatedDuration: "3–4 weeks",
    dependencies: "Phases 1–2",
  },
  {
    phase: "Phase 4: Integration & QA",
    estimatedDuration: "1–2 weeks",
    dependencies: "Phase 3",
  },
  {
    phase: "Phase 5: Deployment & Handover",
    estimatedDuration: "3–5 days",
    dependencies: "Phase 4",
  },
];

const PHASE_TASK_TEMPLATES: Record<string, string[]> = {
  "Phase 1: Discovery & Planning": [
    "Stakeholder kickoff and requirements workshop",
    "Scope definition and acceptance criteria",
    "Technical architecture planning",
    "Project plan and milestone schedule",
  ],
  "Phase 2: UI/UX Design": [
    "User flow mapping and wireframes",
    "Visual design and component library",
    "Interactive prototype review",
    "Design sign-off",
  ],
  "Phase 4: Integration & QA": [
    "Third-party API and service integration",
    "End-to-end and regression testing",
    "Performance and security review",
    "User acceptance testing support",
  ],
  "Phase 5: Deployment & Handover": [
    "Production environment setup",
    "Deployment and smoke testing",
    "Documentation and knowledge transfer",
    "Post-launch support handover",
  ],
};

function parseTimelinePhases(timeline: string): ParsedPhase[] {
  const matches = [
    ...timeline.matchAll(
      /Phase\s*(\d+)\s*[—–-]\s*([^(:\n]+?)\s*\(([^)]+)\)\s*:?\s*([^\n]*)/gi
    ),
  ];

  if (matches.length === 0) {
    return [];
  }

  return matches.map((match) => ({
    phase: `Phase ${match[1]}: ${match[2].trim()}`,
    duration: match[3].trim(),
    description: match[4]?.trim() || "",
  }));
}

function extractTotalDuration(timeline: string): string | null {
  const match = timeline.match(/Total estimated duration:\s*([^\n.]+)/i);
  return match?.[1]?.trim() ?? null;
}

function buildDependencyLabel(phaseIndex: number): string {
  if (phaseIndex === 0) {
    return "None";
  }

  if (phaseIndex === 1) {
    return "Phase 1";
  }

  return `Phases 1–${phaseIndex}`;
}

function tasksFromDescription(description: string): string[] {
  if (!description) {
    return [];
  }

  const segments = description
    .split(/[,;]+/)
    .map((segment) => segment.trim())
    .filter(Boolean);

  return segments.length > 0 ? segments : [description];
}

function buildFromParsedPhases(
  parsedPhases: ParsedPhase[],
  features: string[]
): WorkScheduleRow[] {
  const developmentPhaseIndex = parsedPhases.findIndex((phase) =>
    /development|build|implementation|core/i.test(phase.phase)
  );

  return parsedPhases.map((parsedPhase, index) => {
    let tasks: string[];

    if (index === developmentPhaseIndex && features.length > 0) {
      tasks = features.slice(0, 8);
    } else {
      const templateTasks = PHASE_TASK_TEMPLATES[parsedPhase.phase];
      const descriptionTasks = tasksFromDescription(parsedPhase.description);

      tasks =
        descriptionTasks.length > 0
          ? descriptionTasks
          : templateTasks ?? [`Execute ${parsedPhase.phase.toLowerCase()} activities`];
    }

    return {
      phase: parsedPhase.phase,
      tasks,
      estimatedDuration: parsedPhase.duration,
      dependencies: buildDependencyLabel(index),
    };
  });
}

function buildDefaultSchedule(features: string[]): WorkScheduleRow[] {
  const developmentTasks =
    features.length > 0
      ? features.slice(0, 8)
      : [
          "Core application modules",
          "Business logic and data models",
          "API and database implementation",
        ];

  return DEFAULT_SCHEDULE.map((row) => {
    if (row.phase.includes("Core Development")) {
      return { ...row, tasks: developmentTasks };
    }

    return {
      ...row,
      tasks: PHASE_TASK_TEMPLATES[row.phase] ?? [`Complete ${row.phase}`],
    };
  });
}

export function generateWorkSchedule(proposal: GeminiProposal): WorkSchedule {
  const parsedPhases = parseTimelinePhases(proposal.timeline);
  const totalFromTimeline = extractTotalDuration(proposal.timeline);

  const rows =
    parsedPhases.length > 0
      ? buildFromParsedPhases(parsedPhases, proposal.features)
      : buildDefaultSchedule(proposal.features);

  const totalDuration =
    totalFromTimeline ??
    `${rows.length} phases (${rows.map((row) => row.estimatedDuration).join(", ")})`;

  return { rows, totalDuration };
}
