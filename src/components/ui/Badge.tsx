import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "accent";
}

export function Badge({ children, className, variant = "default" }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        variant === "default" && "border border-white/10 bg-white/5 text-zinc-300",
        variant === "accent" &&
          "border border-violet-500/30 bg-violet-500/10 text-violet-300",
        className
      )}
    >
      {children}
    </span>
  );
}
