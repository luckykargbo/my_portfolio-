import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface CardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Subtle light-mode card container following the editorial surface tokens.
 */
export function Card({ children, className }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-canvas p-6 shadow-[var(--shadow-soft)]",
        className
      )}
    >
      {children}
    </div>
  );
}
