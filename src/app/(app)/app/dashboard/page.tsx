import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DashboardHome } from "@/components/app-shell/DashboardHome";
import { getAuthSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const session = await getAuthSession();
  if (!session) redirect("/login");

  return <DashboardHome session={session} />;
}
