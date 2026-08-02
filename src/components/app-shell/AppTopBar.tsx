"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { DashboardIcon } from "@/components/app-shell/DashboardIcon";
import { useDashboardShell } from "@/components/app-shell/DashboardShellProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { dashboardQuickActions } from "@/constants/dashboard-nav";
import { signOutAction } from "@/lib/auth/actions";
import { ROLE_LABELS } from "@/types/auth";
import type { AuthUserSession } from "@/types/auth";
import { cn } from "@/lib/utils";

const PLACEHOLDER_NOTIFICATIONS = [
  { id: "1", title: "Welcome to ClientScope AI", time: "Just now" },
  { id: "2", title: "Dashboard foundation is ready", time: "Today" },
  { id: "3", title: "Module placeholders available", time: "Today" },
];

export function AppTopBar({ session }: { session: AuthUserSession }) {
  const role = session.profile?.role ?? "intern";
  const { theme, toggleTheme } = useTheme();
  const { openMobileNav, toggleSidebar } = useDashboardShell();
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!barRef.current?.contains(event.target as Node)) {
        setNotificationsOpen(false);
        setQuickOpen(false);
        setUserOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  return (
    <header
      ref={barRef}
      className="sticky top-0 z-30 border-b border-[var(--dash-border)] bg-[var(--dash-topbar)] backdrop-blur-xl"
    >
      <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-4 lg:px-6">
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--dash-muted)] transition hover:bg-[var(--dash-hover)] hover:text-[var(--dash-text)] lg:hidden"
          aria-label="Open navigation"
          onClick={openMobileNav}
        >
          <DashboardIcon name="menu" />
        </button>
        <button
          type="button"
          className="hidden h-10 w-10 items-center justify-center rounded-xl text-[var(--dash-muted)] transition hover:bg-[var(--dash-hover)] hover:text-[var(--dash-text)] lg:inline-flex"
          aria-label="Toggle sidebar"
          onClick={toggleSidebar}
        >
          <DashboardIcon name="menu" />
        </button>

        <div className="relative min-w-0 flex-1">
          <label className="sr-only" htmlFor="global-search">
            Global search
          </label>
          <div
            className={cn(
              "flex items-center gap-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-3 transition",
              searchOpen && "ring-2 ring-violet-500/30"
            )}
          >
            <DashboardIcon name="search" className="h-4 w-4 shrink-0 text-[var(--dash-muted)]" />
            <input
              id="global-search"
              type="search"
              placeholder="Search companies, contacts, proposals..."
              className="h-10 w-full min-w-0 bg-transparent text-sm text-[var(--dash-text)] placeholder:text-[var(--dash-muted)] focus:outline-none"
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setSearchOpen(false)}
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="relative">
            <button
              type="button"
              aria-label="Quick actions"
              aria-expanded={quickOpen}
              onClick={() => {
                setQuickOpen((v) => !v);
                setNotificationsOpen(false);
                setUserOpen(false);
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--dash-muted)] transition hover:bg-[var(--dash-hover)] hover:text-[var(--dash-text)]"
            >
              <DashboardIcon name="plus" />
            </button>
            {quickOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-solid)] p-2 shadow-xl">
                <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                  Quick actions
                </p>
                {dashboardQuickActions.map((action) => (
                  <Link
                    key={action.href}
                    href={action.href}
                    onClick={() => setQuickOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-[var(--dash-text-soft)] transition hover:bg-[var(--dash-hover)] hover:text-[var(--dash-text)]"
                  >
                    {action.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              onClick={() => {
                setNotificationsOpen((v) => !v);
                setQuickOpen(false);
                setUserOpen(false);
              }}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--dash-muted)] transition hover:bg-[var(--dash-hover)] hover:text-[var(--dash-text)]"
            >
              <DashboardIcon name="bell" />
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-violet-500" />
            </button>
            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-solid)] p-2 shadow-xl sm:w-80">
                <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--dash-muted)]">
                  Notifications
                </p>
                {PLACEHOLDER_NOTIFICATIONS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg px-3 py-2.5 transition hover:bg-[var(--dash-hover)]"
                  >
                    <p className="text-sm text-[var(--dash-text)]">{item.title}</p>
                    <p className="text-xs text-[var(--dash-muted)]">{item.time}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            onClick={toggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--dash-muted)] transition hover:bg-[var(--dash-hover)] hover:text-[var(--dash-text)]"
          >
            <DashboardIcon name={theme === "dark" ? "sun" : "moon"} />
          </button>

          <div className="relative">
            <button
              type="button"
              aria-label="User menu"
              aria-expanded={userOpen}
              onClick={() => {
                setUserOpen((v) => !v);
                setQuickOpen(false);
                setNotificationsOpen(false);
              }}
              className="flex max-w-[10rem] items-center gap-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-soft)] px-2 py-1.5 transition hover:bg-[var(--dash-hover)] sm:max-w-none sm:px-3"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 text-xs font-bold text-white">
                {(session.profile?.full_name ?? session.email).slice(0, 1).toUpperCase()}
              </div>
              <div className="hidden min-w-0 text-left md:block">
                <p className="truncate text-sm font-medium text-[var(--dash-text)]">
                  {session.profile?.full_name ?? session.email}
                </p>
                <p className="truncate text-[10px] text-[var(--dash-muted)]">
                  {ROLE_LABELS[role]}
                </p>
              </div>
            </button>
            {userOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-panel-solid)] p-2 shadow-xl">
                <div className="border-b border-[var(--dash-border)] px-3 py-2">
                  <p className="truncate text-sm font-medium text-[var(--dash-text)]">
                    {session.profile?.full_name ?? "User"}
                  </p>
                  <p className="truncate text-xs text-[var(--dash-muted)]">{session.email}</p>
                </div>
                <Link
                  href="/app/profile"
                  onClick={() => setUserOpen(false)}
                  className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--dash-text-soft)] hover:bg-[var(--dash-hover)]"
                >
                  <DashboardIcon name="profile" className="h-4 w-4" />
                  Profile
                </Link>
                <Link
                  href="/app/settings"
                  onClick={() => setUserOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--dash-text-soft)] hover:bg-[var(--dash-hover)]"
                >
                  <DashboardIcon name="settings" className="h-4 w-4" />
                  Settings
                </Link>
                <Link
                  href="/"
                  onClick={() => setUserOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--dash-text-soft)] hover:bg-[var(--dash-hover)]"
                >
                  Public site
                </Link>
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                  >
                    <DashboardIcon name="logout" className="h-4 w-4" />
                    Sign out
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
