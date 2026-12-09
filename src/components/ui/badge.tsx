import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type BadgeVariant = "neutral" | "accent" | "outline";

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  neutral: "bg-surface text-muted border border-line",
  accent: "bg-accent-soft text-accent border border-transparent",
  outline: "bg-transparent text-ink border border-line",
};

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({
  children,
  variant = "neutral",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium tracking-tight",
        BADGE_VARIANTS[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
