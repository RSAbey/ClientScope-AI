import { GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";
import {
  DEVELOPER_GUIDELINE_SECTIONS,
  type DeveloperGuidelines,
} from "@/types/developer-guidelines";

interface DeveloperGuidelinesSectionProps {
  guidelines: DeveloperGuidelines;
  className?: string;
}

function GuidelineList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, index) => (
        <li
          key={`${item}-${index}`}
          className="flex items-start gap-3 text-sm text-zinc-300 sm:text-base"
        >
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
          <span className="leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function FolderStructureTree({ lines }: { lines: string[] }) {
  return (
    <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/30 p-4 font-mono text-xs leading-relaxed text-cyan-200/90 sm:text-sm">
      {lines.join("\n")}
    </pre>
  );
}

export function DeveloperGuidelinesSection({
  guidelines,
  className,
}: DeveloperGuidelinesSectionProps) {
  return (
    <div className={cn("space-y-4 sm:space-y-6", className)}>
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        {DEVELOPER_GUIDELINE_SECTIONS.map((section) => {
          const content = guidelines[section.key];

          return (
            <GlassCard
              key={section.key}
              hover
              className={cn(
                "p-5 sm:p-6",
                section.key === "recommendedArchitecture" && "lg:col-span-2"
              )}
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 text-lg">
                  {section.icon}
                </div>
                <h4 className="text-base font-semibold text-white sm:text-lg">
                  {section.title}
                </h4>
              </div>

              {section.key === "recommendedArchitecture" && (
                <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {content as string}
                </p>
              )}

              {section.key === "folderStructure" && (
                <FolderStructureTree lines={content as string[]} />
              )}

              {section.key !== "recommendedArchitecture" &&
                section.key !== "folderStructure" && (
                  <GuidelineList items={content as string[]} />
                )}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
