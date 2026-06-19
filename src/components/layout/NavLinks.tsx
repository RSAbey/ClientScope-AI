"use client";

import Link from "next/link";

import { useActiveSection } from "@/contexts/active-section-context";
import { navLinks } from "@/constants/site";
import { cn } from "@/lib/utils";

export function NavLinks() {
  const { isActive } = useActiveSection();

  return (
    <>
      {navLinks.map((link) => {
        const active = isActive(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative inline-flex min-h-[44px] items-center whitespace-nowrap px-1 text-xs transition-colors duration-200 lg:text-sm",
              "rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0f]",
              active ? "font-medium text-white" : "text-zinc-400 hover:text-white"
            )}
          >
            {link.label}
            <span
              className={cn(
                "absolute -bottom-1 left-0 h-0.5 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300",
                active ? "w-full opacity-100" : "w-0 opacity-0"
              )}
              aria-hidden
            />
          </Link>
        );
      })}
    </>
  );
}
