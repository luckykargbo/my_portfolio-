import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/cn";

interface AdminFieldProps {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}

export function AdminField({ id, label, hint, children }: AdminFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function AdminInput({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "h-10 w-full rounded-xl border border-line bg-canvas px-3 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none disabled:bg-surface disabled:text-muted",
        className
      )}
    />
  );
}

export function AdminTextarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "w-full rounded-xl border border-line bg-canvas p-3 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none disabled:bg-surface disabled:text-muted",
        className
      )}
    />
  );
}

export function AdminSelect({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "h-10 w-full rounded-xl border border-line bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none disabled:bg-surface disabled:text-muted",
        className
      )}
    >
      {children}
    </select>
  );
}

interface StatusBannerProps {
  tone: "success" | "error" | "info";
  message: string;
}

export function StatusBanner({ tone, message }: StatusBannerProps) {
  const styles =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : tone === "success"
        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
        : "border-accent/20 bg-accent-soft text-ink";

  return (
    <div
      role="status"
      className={cn("rounded-xl border px-4 py-3 text-sm", styles)}
    >
      {message}
    </div>
  );
}
