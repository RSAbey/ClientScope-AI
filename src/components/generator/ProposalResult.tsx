import { GlassCard } from "@/components/ui/GlassCard";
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
  className?: string;
}

function SectionIcon({ icon }: { icon: string }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 text-lg">
      {icon}
    </div>
  );
}

export function ProposalResult({ proposal, className }: ProposalResultProps) {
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
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white sm:text-xl">
            Your Proposal
          </h3>
          <p className="mt-1 text-sm text-zinc-500">
            Review each section before sending to your client.
          </p>
        </div>
        <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 sm:inline-flex">
          Ready to review
        </span>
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
    </div>
  );
}
