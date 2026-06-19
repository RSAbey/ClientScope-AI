"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { navLinks } from "@/constants/site";

const MOBILE_SECTION_IDS = ["generator", "features", "about", "contact"] as const;

const DESKTOP_SECTION_IDS = navLinks.map((link) => link.href.replace("#", ""));

type ActiveSectionContextValue = {
  activeSection: string | null;
  isHomeActive: boolean;
  isActive: (href: string) => boolean;
};

const ActiveSectionContext = createContext<ActiveSectionContextValue | null>(null);

function resolveSectionFromHref(href: string): string | null {
  if (href === "/" || href === "#") return null;
  return href.startsWith("#") ? href.slice(1) : null;
}

export function ActiveSectionProvider({ children }: { children: React.ReactNode }) {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [isHomeActive, setIsHomeActive] = useState(true);

  const updateActiveSection = useCallback(() => {
    const headerOffset = 80;
    const scrollPosition = window.scrollY + headerOffset;

    const sectionIds = Array.from(
      new Set([...DESKTOP_SECTION_IDS, ...MOBILE_SECTION_IDS])
    );

    let current: string | null = null;

    for (const id of sectionIds) {
      const element = document.getElementById(id);
      if (element && element.offsetTop <= scrollPosition) {
        current = id;
      }
    }

    setActiveSection(current);
    setIsHomeActive(window.scrollY < 120);
  }, []);

  useEffect(() => {
    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [updateActiveSection]);

  const isActive = useCallback(
    (href: string) => {
      const section = resolveSectionFromHref(href);
      if (section === null) return isHomeActive;
      return activeSection === section;
    },
    [activeSection, isHomeActive]
  );

  const value = useMemo(
    () => ({ activeSection, isHomeActive, isActive }),
    [activeSection, isHomeActive, isActive]
  );

  return (
    <ActiveSectionContext.Provider value={value}>{children}</ActiveSectionContext.Provider>
  );
}

export function useActiveSection() {
  const context = useContext(ActiveSectionContext);
  if (!context) {
    throw new Error("useActiveSection must be used within ActiveSectionProvider");
  }
  return context;
}
