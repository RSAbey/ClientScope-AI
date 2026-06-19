import Link from "next/link";
import { siteConfig } from "@/constants/site";

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#0a0a0f]/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500">
                <span className="text-xs font-bold text-white">CS</span>
              </div>
              <span className="font-semibold text-white">{siteConfig.name}</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              {siteConfig.description}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Product</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href="#features" className="text-sm text-zinc-400 hover:text-white">
                  Features
                </Link>
              </li>
              <li>
                <Link href="#how-it-works" className="text-sm text-zinc-400 hover:text-white">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="#pricing" className="text-sm text-zinc-400 hover:text-white">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Built For</h3>
            <ul className="mt-4 space-y-2">
              <li className="text-sm text-zinc-400">Freelancers</li>
              <li className="text-sm text-zinc-400">Agencies</li>
              <li className="text-sm text-zinc-400">Software Companies</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 sm:flex-row">
          <p className="text-sm text-zinc-500">
            © {new Date().getFullYear()} {siteConfig.name}. Built for Build With Cursor Live Sri Lanka.
          </p>
          <p className="text-sm text-zinc-500">Powered by Gemini AI</p>
        </div>
      </div>
    </footer>
  );
}
