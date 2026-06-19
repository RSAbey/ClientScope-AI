import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { proposalSections, siteConfig } from "@/constants/site";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/4 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute top-1/3 right-0 h-[400px] w-[400px] rounded-full bg-cyan-500/15 blur-[100px]" />
        <div className="absolute bottom-0 left-0 h-[300px] w-[300px] rounded-full bg-violet-800/10 blur-[80px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <Badge variant="accent" className="mb-6 max-w-full text-center text-[11px] leading-snug sm:text-xs">
            ✨ Build With Cursor Live Sri Lanka
          </Badge>

          <h1 className="text-[1.65rem] leading-tight font-bold tracking-tight text-white min-[375px]:text-4xl sm:text-5xl lg:text-6xl">
            Turn Client Requirements Into{" "}
            <span className="bg-gradient-to-r from-violet-400 via-cyan-400 to-violet-400 bg-clip-text text-transparent">
              Winning Proposals
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg lg:text-xl">
            {siteConfig.tagline}. Generate project summaries, feature lists, timelines,
            LKR cost estimates, and tech stack recommendations — instantly.
          </p>

          <div className="mt-10 flex w-full flex-col items-stretch justify-center gap-3 px-1 sm:flex-row sm:items-center sm:gap-4">
            <a href="#generator" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                Generate Your First Proposal
              </Button>
            </a>
            <a href="#how-it-works" className="w-full sm:w-auto">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                See How It Works
              </Button>
            </a>
          </div>
        </div>

        {/* Preview card */}
        <div className="mx-auto mt-16 max-w-3xl">
          <GlassCard className="overflow-hidden p-0">
            <div className="border-b border-white/10 bg-white/[0.03] px-4 py-3 sm:px-6 sm:py-4">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-red-500/80" />
                <div className="h-3 w-3 rounded-full bg-yellow-500/80" />
                <div className="h-3 w-3 rounded-full bg-green-500/80" />
                <span className="ml-4 text-sm text-zinc-500">Proposal Preview</span>
              </div>
            </div>
            <div className="space-y-4 p-4 sm:p-6">
              {proposalSections.map((section, index) => (
                <div key={section} className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/20 text-xs font-bold text-violet-300">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{section}</p>
                    <div className="mt-1 h-2 w-full max-w-xs rounded-full bg-white/10">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500"
                        style={{ width: `${85 - index * 10}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </section>
  );
}
