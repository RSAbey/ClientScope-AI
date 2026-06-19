import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";

export function CTA() {
  return (
    <section id="generator" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <GlassCard className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-violet-600/20 blur-[80px]" />
            <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-cyan-500/15 blur-[80px]" />
          </div>

          <div className="relative mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to Win Your Next Client?
            </h2>
            <p className="mt-4 text-lg text-zinc-400">
              The proposal generator is coming in Phase 2. Paste requirements, hit
              generate, and get a complete professional proposal powered by Gemini AI.
            </p>
            <div className="mt-8">
              <Button variant="primary" size="lg" disabled>
                Coming in Phase 2
              </Button>
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
