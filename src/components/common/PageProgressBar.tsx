"use client";

import { useEffect, useState } from "react";

import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export function PageProgressBar() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    setProgress(0);

    const frame1 = requestAnimationFrame(() => setProgress(30));
    const timer1 = setTimeout(() => setProgress(70), 120);
    const timer2 = setTimeout(() => setProgress(100), 280);
    const timer3 = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 520);

    return () => {
      cancelAnimationFrame(frame1);
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [pathname]);

  return (
    <div
      role="progressbar"
      aria-hidden={!visible}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
      className={cn(
        "pointer-events-none fixed top-0 right-0 left-0 z-[100] h-0.5 overflow-hidden transition-opacity duration-300",
        visible ? "opacity-100" : "opacity-0"
      )}
    >
      <div
        className="h-full bg-gradient-to-r from-violet-500 via-cyan-400 to-violet-500 shadow-[0_0_12px_rgba(124,58,237,0.6)] transition-[width] duration-300 ease-out motion-reduce:transition-none"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
