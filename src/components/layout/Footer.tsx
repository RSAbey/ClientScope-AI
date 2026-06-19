import Link from "next/link";

import { companyProfile, consultantProfile } from "@/constants/consultant-profile";
import { proposalBranding } from "@/constants/proposal-pdf";
import { navLinks, siteConfig } from "@/constants/site";
import { cn } from "@/lib/utils";

const socialLinks = [
  {
    label: "Website",
    href: consultantProfile.profiles.website,
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: consultantProfile.profiles.linkedin,
    icon: (
      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: consultantProfile.profiles.facebook,
    icon: (
      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
] as const;

const footerLinkClass =
  "inline-flex min-h-[44px] items-center text-sm text-zinc-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0f] rounded-md";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="border-t border-white/5 bg-[#0a0a0f]/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500">
                <span className="text-xs font-bold text-white">CS</span>
              </div>
              <span className="font-semibold text-white">{siteConfig.name}</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              {siteConfig.description}
            </p>
            <p className="mt-4 text-sm text-zinc-500">
              A product of{" "}
              <span className="text-zinc-300">{companyProfile.name}</span>
            </p>
            <p className="mt-1 text-xs italic text-zinc-500">
              &ldquo;{companyProfile.motto}&rdquo;
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Product</h3>
            <ul className="mt-4 space-y-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={footerLinkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Company</h3>
            <ul className="mt-4 space-y-1">
              <li>
                <a href={`mailto:${proposalBranding.email}`} className={cn(footerLinkClass, "break-all")}>
                  {proposalBranding.email}
                </a>
              </li>
              <li>
                <a
                  href={companyProfile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={footerLinkClass}
                >
                  {consultantProfile.profiles.websiteDisplay}
                </a>
              </li>
              <li>
                <Link href="#about" className={footerLinkClass}>
                  About the Team
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Connect</h3>
            <div className="mt-4 flex flex-wrap gap-3">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit our ${link.label}`}
                  className={cn(
                    "inline-flex h-11 w-11 items-center justify-center rounded-xl",
                    "border border-white/10 bg-white/5 text-zinc-400 backdrop-blur-sm",
                    "transition-all hover:border-violet-500/30 hover:bg-violet-500/10 hover:text-white",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0f]"
                  )}
                >
                  {link.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 sm:flex-row">
          <p className="text-balance text-center text-xs leading-relaxed text-zinc-500 sm:text-left sm:text-sm">
            © {year} {companyProfile.name}. All rights reserved.{" "}
            <span className="block sm:inline">{siteConfig.name} is built for Build With Cursor Live Sri Lanka.</span>
          </p>
          <p className="text-sm text-zinc-500">Powered by Gemini AI</p>
        </div>
      </div>
    </footer>
  );
}
