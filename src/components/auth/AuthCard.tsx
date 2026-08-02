import Link from "next/link";

import { GlassCard } from "@/components/ui/GlassCard";
import { siteConfig } from "@/constants/site";

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-md">
      <div className="mb-8 text-center">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500">
            <span className="text-sm font-bold text-white">CS</span>
          </div>
          <span className="text-lg font-semibold text-white">{siteConfig.name}</span>
        </Link>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-zinc-400">{subtitle}</p>
      </div>
      <GlassCard className="p-6 sm:p-8">{children}</GlassCard>
    </div>
  );
}
