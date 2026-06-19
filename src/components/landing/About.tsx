import { Badge } from "@/components/ui/Badge";
import { GlassCard } from "@/components/ui/GlassCard";
import { companyProfile, consultantProfile } from "@/constants/consultant-profile";

const socialLinks = [
  {
    label: "Website",
    href: consultantProfile.profiles.website,
    display: consultantProfile.profiles.websiteDisplay,
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418"
        />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: consultantProfile.profiles.linkedin,
    display: "LinkedIn Profile",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: consultantProfile.profiles.facebook,
    display: "Facebook Profile",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
] as const;

function ProfileAvatar() {
  return (
    <div className="relative shrink-0">
      <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-violet-500 via-cyan-400 to-violet-600 opacity-80 blur-sm" />
      <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-gradient-to-br from-zinc-800 to-zinc-900 shadow-lg sm:h-28 sm:w-28">
        <svg
          className="h-12 w-12 text-zinc-500 sm:h-14 sm:w-14"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.25}
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
          />
        </svg>
        <span className="sr-only">Profile photo placeholder for {consultantProfile.name}</span>
      </div>
    </div>
  );
}

export function About() {
  return (
    <section id="about" className="relative overflow-hidden py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute bottom-0 left-1/4 h-[420px] w-[420px] rounded-full bg-violet-600/15 blur-[120px]" />
        <div className="absolute top-1/3 right-0 h-[320px] w-[320px] rounded-full bg-cyan-500/10 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="accent" className="mb-4">
            About ClientScope AI
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Built by a Developer,{" "}
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              For Developers
            </span>
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Meet the creator behind ClientScope AI and the company powering professional
            software proposals for teams across Sri Lanka and beyond.
          </p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-5 lg:gap-10">
          <GlassCard
            hover
            className="relative overflow-hidden border-violet-500/20 bg-white/[0.04] lg:col-span-3"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start">
              <ProfileAvatar />

              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-widest text-violet-300">
                  Creator
                </p>
                <h3 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                  {consultantProfile.name}
                </h3>

                <div className="mt-4 flex flex-wrap gap-2">
                  {consultantProfile.roles.map((role) => (
                    <span
                      key={role}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-zinc-300 backdrop-blur-sm"
                    >
                      {role}
                    </span>
                  ))}
                </div>

                <p className="mt-6 text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {consultantProfile.landingBio}
                </p>

                <div className="mt-8">
                  <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                    Connect
                  </p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    {socialLinks.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex min-h-[48px] w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-300 backdrop-blur-sm transition-all hover:border-violet-500/30 hover:bg-violet-500/10 hover:text-white sm:w-auto sm:py-2.5"
                      >
                        <span className="text-violet-400 transition-colors group-hover:text-cyan-400">
                          {link.icon}
                        </span>
                        <span className="font-medium">{link.label}</span>
                        <span className="hidden text-zinc-500 sm:inline">·</span>
                        <span className="truncate text-zinc-500 group-hover:text-zinc-400 sm:max-w-[180px]">
                          {link.display}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard
            hover
            className="relative overflow-hidden border-cyan-500/20 bg-white/[0.04] lg:col-span-2"
          >
            <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />

            <div className="relative">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 shadow-lg shadow-violet-500/20">
                <span className="text-lg font-bold text-white">360</span>
              </div>

              <p className="text-xs font-medium uppercase tracking-widest text-cyan-300">
                Company Overview
              </p>
              <h3 className="mt-1 text-lg font-bold leading-snug text-white min-[425px]:text-xl sm:text-2xl">
                {companyProfile.name}
              </h3>
              <p className="mt-1 text-sm italic text-zinc-500">
                &ldquo;{companyProfile.motto}&rdquo;
              </p>

              <p className="mt-5 text-sm leading-relaxed text-zinc-300 sm:text-base">
                {companyProfile.description}
              </p>

              <div className="mt-6">
                <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                  Core Services
                </p>
                <ul className="mt-3 space-y-2">
                  {companyProfile.services.slice(0, 6).map((service) => (
                    <li key={service} className="flex items-start gap-2 text-sm text-zinc-400">
                      <svg
                        className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      {service}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-zinc-500">
                  + {companyProfile.services.length - 6} more services available
                </p>
              </div>

              <a
                href={companyProfile.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-gradient-to-r from-violet-600/20 to-cyan-500/20 px-4 py-3 text-sm font-medium text-white transition-all hover:border-violet-500/40 hover:from-violet-600/30 hover:to-cyan-500/30 sm:w-auto sm:justify-start sm:py-2.5"
              >
                <svg className="h-4 w-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                </svg>
                Visit {consultantProfile.profiles.websiteDisplay}
              </a>
            </div>
          </GlassCard>
        </div>
      </div>
    </section>
  );
}
