import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function GlassCard({ children, className, hover = false }: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl",
        "shadow-[0_8px_32px_rgba(0,0,0,0.37)]",
        hover && "transition-all duration-300 hover:border-white/20 hover:bg-white/[0.08]",
        className
      )}
    >
      {children}
    </div>
  );
}
