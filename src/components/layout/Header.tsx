import Link from "next/link";
import { siteConfig } from "@/constants/site";
import { MobileNav } from "@/components/layout/MobileNav";
import { NavLinks } from "@/components/layout/NavLinks";
import { Button } from "@/components/ui/Button";

export function Header() {
  return (
    <header className="fixed top-0 z-50 w-full border-b border-white/5 bg-[#0a0a0f]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-h-[44px] min-w-0 shrink items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0f]"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500">
            <span className="text-sm font-bold text-white">CS</span>
          </div>
          <span className="truncate text-base font-semibold text-white sm:text-lg">
            {siteConfig.name}
          </span>
        </Link>

        <nav
          className="hidden min-w-0 items-center gap-3 md:flex lg:gap-6 xl:gap-8"
          aria-label="Main navigation"
        >
          <NavLinks />
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link href="/login" className="hidden sm:inline-flex">
            <Button variant="ghost" size="sm">
              Sign In
            </Button>
          </Link>
          <Link href="/app/dashboard" className="hidden md:inline-flex">
            <Button variant="primary" size="sm">
              Dashboard
            </Button>
          </Link>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
