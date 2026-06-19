import { GlassCard } from "@/components/ui/GlassCard";

const steps = [
  {
    step: "01",
    title: "Paste Requirements",
    description:
      "Copy and paste your client's project requirements, brief, or RFP into the input field.",
  },
  {
    step: "02",
    title: "Generate Proposal",
    description:
      "Click generate and let Gemini AI analyze the requirements and craft a professional proposal.",
  },
  {
    step: "03",
    title: "Review & Send",
    description:
      "Review the generated summary, features, timeline, costs, and tech stack — then send to your client.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Three simple steps from client brief to professional proposal.
          </p>
        </div>

        <div className="relative mt-16">
          <div className="absolute top-1/2 left-0 hidden h-0.5 w-full -translate-y-1/2 bg-gradient-to-r from-transparent via-violet-500/30 to-transparent lg:block" />

          <div className="grid gap-8 lg:grid-cols-3">
            {steps.map((item) => (
              <GlassCard key={item.step} hover className="relative">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-sm font-bold text-white">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {item.description}
                </p>
              </GlassCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
