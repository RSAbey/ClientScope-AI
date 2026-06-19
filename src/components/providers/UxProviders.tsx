"use client";

import { ActiveSectionProvider } from "@/contexts/active-section-context";

export function UxProviders({ children }: { children: React.ReactNode }) {
  return <ActiveSectionProvider>{children}</ActiveSectionProvider>;
}
