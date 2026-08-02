import { redirect } from "next/navigation";

import { AppSidebar } from "@/components/app-shell/AppSidebar";
import { AppTopBar } from "@/components/app-shell/AppTopBar";
import { DashboardShellProvider } from "@/components/app-shell/DashboardShellProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { getAuthSession } from "@/lib/auth/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getAuthSession();

  if (!session) {
    redirect("/login?next=/app/dashboard");
  }

  return (
    <ThemeProvider>
      <DashboardShellProvider>
        <div className="dash-shell flex min-h-screen bg-[var(--dash-bg)] text-[var(--dash-text)]">
          <AppSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <AppTopBar session={session} />
            <main
              id="main-content"
              className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8"
              tabIndex={-1}
            >
              {children}
            </main>
          </div>
        </div>
      </DashboardShellProvider>
    </ThemeProvider>
  );
}
