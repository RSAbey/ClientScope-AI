import { GlassCard } from "@/components/ui/GlassCard";
import { targetUsers } from "@/constants/site";

const icons: Record<string, React.ReactNode> = {
  User: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  ),
  Building2: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
    </svg>
  ),
  Code2: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
    </svg>
  ),
};

export function Features() {
  return (
    <section id="features" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Built for Modern Software Teams
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Whether you&apos;re a solo freelancer or a growing agency, ClientScope AI
            helps you respond to client inquiries with confidence.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {targetUsers.map((user) => (
            <GlassCard key={user.title} hover>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 text-violet-300">
                {icons[user.icon]}
              </div>
              <h3 className="text-lg font-semibold text-white">{user.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {user.description}
              </p>
            </GlassCard>
          ))}
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Instant Generation", desc: "AI-powered proposals in under 30 seconds" },
            { title: "LKR Cost Estimates", desc: "Localized pricing for Sri Lankan market" },
            { title: "Tech Stack Advice", desc: "Smart recommendations based on requirements" },
            { title: "Export Ready", desc: "Professional format ready to send to clients" },
          ].map((feature) => (
            <GlassCard key={feature.title} className="text-center">
              <h3 className="font-semibold text-white">{feature.title}</h3>
              <p className="mt-2 text-sm text-zinc-400">{feature.desc}</p>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}
