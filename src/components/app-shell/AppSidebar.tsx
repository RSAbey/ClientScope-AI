"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { DashboardIcon } from "@/components/app-shell/DashboardIcon";
import { useDashboardShell } from "@/components/app-shell/DashboardShellProvider";
import { dashboardNavGroups } from "@/constants/dashboard-nav";
import { siteConfig } from "@/constants/site";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, mobileNavOpen, closeMobileNav, toggleSidebar } =
    useDashboardShell();

  return (
    <>
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={closeMobileNav}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[var(--dash-border)] bg-[var(--dash-sidebar)] backdrop-blur-xl transition-all duration-300 lg:static lg:translate-x-0",
          sidebarCollapsed ? "lg:w-[4.5rem]" : "lg:w-64",
          mobileNavOpen ? "w-72 translate-x-0" : "w-72 -translate-x-full"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-[var(--dash-border)] px-3",
            sidebarCollapsed ? "lg:justify-center" : "justify-between"
          )}
        >
          <Link
            href="/app/dashboard"
            onClick={closeMobileNav}
            className="flex min-w-0 items-center gap-2"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500">
              <span className="text-xs font-bold text-white">CS</span>
            </div>
            <span
              className={cn(
                "truncate font-semibold text-[var(--dash-text)]",
                sidebarCollapsed && "lg:hidden"
              )}
            >
              {siteConfig.name}
            </span>
          </Link>
          <button
            type="button"
            onClick={toggleSidebar}
            className={cn(
              "hidden h-9 w-9 items-center justify-center rounded-lg text-[var(--dash-muted)] transition hover:bg-[var(--dash-hover)] hover:text-[var(--dash-text)] lg:inline-flex",
              sidebarCollapsed && "lg:hidden"
            )}
            aria-label="Collapse sidebar"
          >
            <DashboardIcon name="chevron" className="h-4 w-4" />
          </button>
        </div>

        <nav
          className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
          aria-label="Dashboard navigation"
        >
          {dashboardNavGroups.map((group) => (
            <div key={group.label}>
              <p
                className={cn(
                  "mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--dash-muted)]",
                  sidebarCollapsed && "lg:text-center lg:tracking-normal"
                )}
              >
                {sidebarCollapsed ? (
                  <span className="hidden lg:inline">•</span>
                ) : null}
                <span className={cn(sidebarCollapsed && "lg:hidden")}>{group.label}</span>
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const exactOnly =
                    item.href === "/app/crm" ||
                    item.href === "/app/research" ||
                    item.href === "/app/engine" ||
                    item.href === "/app/agents";
                  const active =
                    pathname === item.href ||
                    (!exactOnly && pathname.startsWith(`${item.href}/`));

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        title={item.label}
                        onClick={closeMobileNav}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm transition-colors",
                          sidebarCollapsed && "lg:justify-center lg:px-2",
                          active
                            ? "bg-[var(--dash-active)] font-medium text-[var(--dash-text)]"
                            : "text-[var(--dash-muted)] hover:bg-[var(--dash-hover)] hover:text-[var(--dash-text)]"
                        )}
                      >
                        <DashboardIcon
                          name={item.icon}
                          className={cn(
                            "h-5 w-5 shrink-0",
                            active ? "text-[var(--dash-accent)]" : "text-current"
                          )}
                        />
                        <span className={cn(sidebarCollapsed && "lg:hidden")}>
                          {item.label}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-[var(--dash-border)] p-3">
          <button
            type="button"
            onClick={toggleSidebar}
            className={cn(
              "hidden w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm text-[var(--dash-muted)] transition hover:bg-[var(--dash-hover)] hover:text-[var(--dash-text)] lg:flex",
              sidebarCollapsed && "justify-center"
            )}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <DashboardIcon
              name="chevron"
              className={cn("h-4 w-4", sidebarCollapsed && "rotate-180")}
            />
            <span className={cn(sidebarCollapsed && "lg:hidden")}>
              {sidebarCollapsed ? "Expand" : "Collapse"}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
