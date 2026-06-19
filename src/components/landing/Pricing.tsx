import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";

const plans = [
  {
    name: "Free",
    price: "LKR 0",
    period: "forever",
    description: "Perfect for trying out ClientScope AI",
    features: ["3 proposals per month", "Basic AI generation", "Standard templates"],
    highlighted: false,
  },
  {
    name: "Pro",
    price: "LKR 2,990",
    period: "/month",
    description: "For freelancers and small teams",
    features: [
      "Unlimited proposals",
      "Advanced AI generation",
      "Priority support",
      "Export to PDF",
    ],
    highlighted: true,
  },
  {
    name: "Agency",
    price: "LKR 9,990",
    period: "/month",
    description: "For agencies and software companies",
    features: [
      "Everything in Pro",
      "Team collaboration",
      "Custom branding",
      "API access",
    ],
    highlighted: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Simple, Transparent Pricing
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Start free and upgrade as your business grows.
          </p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          {plans.map((plan) => (
            <GlassCard
              key={plan.name}
              className={
                plan.highlighted
                  ? "relative border-violet-500/30 bg-violet-500/5 ring-1 ring-violet-500/20"
                  : ""
              }
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-3 py-1 text-xs font-semibold text-white">
                  Most Popular
                </span>
              )}
              <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-white">{plan.price}</span>
                <span className="text-sm text-zinc-400">{plan.period}</span>
              </div>
              <p className="mt-2 text-sm text-zinc-400">{plan.description}</p>
              <ul className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-zinc-300">
                    <svg
                      className="h-4 w-4 shrink-0 text-cyan-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                variant={plan.highlighted ? "primary" : "secondary"}
                className="mt-8 w-full"
              >
                Get Started
              </Button>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}
