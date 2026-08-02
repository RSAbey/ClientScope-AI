import { redirect } from "next/navigation";

import { getAuthSession } from "@/lib/auth/session";
import { hasRole } from "@/lib/auth/roles";
import type { UserRole } from "@/types/auth";

/**
 * Server-side role gate for pages and layouts.
 * Redirects unauthenticated users to login, unauthorized to dashboard.
 */
export async function requireRole(allowed: UserRole | UserRole[]) {
  const session = await getAuthSession();

  if (!session) {
    redirect("/login");
  }

  const role = session.profile?.role;
  if (!hasRole(role, allowed)) {
    redirect("/app/dashboard?error=forbidden");
  }

  return session;
}
