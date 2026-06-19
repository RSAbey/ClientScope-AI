"use client";

import { DeveloperGuidelinesSection } from "@/components/generator/DeveloperGuidelinesSection";
import { ProposalExportPanel } from "@/components/generator/ProposalExportPanel";
import { WorkScheduleTable } from "@/components/generator/WorkScheduleTable";
import { GlassCard } from "@/components/ui/GlassCard";
import { generateDeveloperGuidelines } from "@/lib/developer-guidelines";
import { generateWorkSchedule } from "@/lib/work-schedule";
import { cn } from "@/lib/utils";
import type { GeminiProposal } from "@/types/proposal";

type ProposalSection = {
  id: string;
  title: string;
  icon: string;
  content: React.ReactNode;
  className?: string;
};

interface ProposalResultProps {
  proposal: GeminiProposal;
  requirements?: string;
  className?: string;
}

function SectionIcon({ icon }: { icon: string }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 text-lg">
      {icon}
    </div>
  );
}

export function ProposalResult({
  proposal,
  requirements,
  className,
}: ProposalResultProps) {
  const workSchedule = generateWorkSchedule(proposal);
  const developerGuidelines = generateDeveloperGuidelines(proposal);

  const sections: ProposalSection[] = [
    {
      id: "summary",
      title: "Project Summary",
      icon: "📋",
      content: (
        <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
          {proposal.summary}
        </p>
      ),
      className: "lg:col-span-2",
    },
    {
      id: "features",
      title: "Features List",
      icon: "✨",
      content: (
        <ul className="space-y-2.5">
          {proposal.features.map((feature, index) => (
            <li
              key={`${feature}-${index}`}
              className="flex items-start gap-3 text-sm text-zinc-300 sm:text-base"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-violet-400 to-cyan-400" />
              <span className="leading-relaxed">{feature}</span>
            </li>
          ))}
        </ul>
      ),
      className: "lg:col-span-2",
    },
    {
      id: "timeline",
      title: "Timeline",
      icon: "📅",
      content: (
        <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300 sm:text-base">
          {proposal.timeline}
        </p>
      ),
    },
    {
      id: "cost",
      title: "Cost Estimate",
      icon: "💰",
      content: (
        <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300 sm:text-base">
          {proposal.cost}
        </p>
      ),
    },
    {
      id: "stack",
      title: "Recommended Tech Stack",
      icon: "🛠️",
      content: (
        <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300 sm:text-base">
          {proposal.stack}
        </p>
      ),
      className: "lg:col-span-2",
    },
  ];

  return (
    <div className={cn("space-y-4 sm:space-y-6", className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-white sm:text-xl">
            Your Proposal
          </h3>
          <p className="mt-1 text-sm text-zinc-500">
            Review each section before sending to your client.
          </p>
        </div>
        <div className="flex w-full min-w-0 flex-col gap-3 sm:w-auto sm:items-end">
          <span className="inline-flex w-fit rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            Ready to review
          </span>
          <ProposalExportPanel
            proposal={proposal}
            requirements={requirements ?? ""}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        {sections.map((section) => (
          <GlassCard
            key={section.id}
            hover
            className={cn("p-5 sm:p-6", section.className)}
          >
            <div className="mb-4 flex items-center gap-3">
              <SectionIcon icon={section.icon} />
              <h4 className="text-base font-semibold text-white sm:text-lg">
                {section.title}
              </h4>
            </div>
            {section.content}
          </GlassCard>
        ))}
      </div>

      <GlassCard hover className="p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-3">
          <SectionIcon icon="📊" />
          <div>
            <h4 className="text-base font-semibold text-white sm:text-lg">
              Project Implementation Schedule
            </h4>
            <p className="mt-0.5 text-sm text-zinc-500">
              Phased delivery plan with tasks, durations, and dependencies.
            </p>
          </div>
        </div>
        <WorkScheduleTable schedule={workSchedule} />
      </GlassCard>

      <GlassCard hover className="p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <SectionIcon icon="👨‍💻" />
          <div>
            <h4 className="text-base font-semibold text-white sm:text-lg">
              Developer Guidelines
            </h4>
            <p className="mt-0.5 text-sm text-zinc-500">
              Technical recommendations for the engineering team.
            </p>
          </div>
        </div>
        <DeveloperGuidelinesSection guidelines={developerGuidelines} />
      </GlassCard>
    </div>
  );
}
