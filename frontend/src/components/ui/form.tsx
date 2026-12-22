import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full bg-background text-sm text-foreground shadow-soft-sm outline-none transition-shadow duration-150 placeholder:text-muted-foreground " +
  "focus-visible:ring-2 focus-visible:ring-ring aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-rose-500/40 disabled:opacity-50";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="px-1 text-[0.8125rem] font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="px-1 text-xs text-rose-700 dark:text-rose-400">
          {error}
        </p>
      ) : (
        hint && <p className="px-1 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">{hint}</p>
      )}
    </div>
  );
}

export function Input({ className, invalid, ...rest }: ComponentProps<"input"> & { invalid?: boolean }) {
  return (
    <input
      aria-invalid={invalid || undefined}
      aria-describedby={invalid && rest.id ? `${rest.id}-error` : undefined}
      className={cn(control, "h-9 rounded-full px-4", className)}
      {...rest}
    />
  );
}

export function Select({ className, invalid, children, ...rest }: ComponentProps<"select"> & { invalid?: boolean }) {
  return (
    <select aria-invalid={invalid || undefined} className={cn(control, "h-9 cursor-pointer rounded-full px-4", className)} {...rest}>
      {children}
    </select>
  );
}

export function Textarea({ className, invalid, ...rest }: ComponentProps<"textarea"> & { invalid?: boolean }) {
  return <textarea aria-invalid={invalid || undefined} className={cn(control, "min-h-20 rounded-2xl px-4 py-2.5", className)} {...rest} />;
}

export function Checkbox({ label, className, ...rest }: ComponentProps<"input"> & { label: ReactNode }) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-2 text-[13px]", className)}>
      <input type="checkbox" className="size-4 accent-[var(--foreground)]" {...rest} />
      {label}
    </label>
  );
}

/** Chip selecionável (dias da semana, áreas). */
export function ToggleChip({
  pressed,
  onToggle,
  children,
}: {
  pressed: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(
        "h-7 rounded-full px-3 text-[13px] transition-[color,background-color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        pressed ? "bg-primary/20 text-foreground shadow-soft-sm" : "bg-muted text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

export function FormMessage({ tone, children }: { tone: "ok" | "error" | "info"; children: ReactNode }) {
  const cls =
    tone === "ok"
      ? "text-emerald-700 dark:text-emerald-300 shadow-[0_0_0_1px_rgb(52_211_153/0.25)]"
      : tone === "error"
        ? "text-rose-700 dark:text-rose-300 shadow-[0_0_0_1px_rgb(244_63_94/0.3)]"
        : "text-muted-foreground shadow-soft-sm";
  return (
    <p role={tone === "error" ? "alert" : "status"} className={cn("rounded-xl bg-background px-3 py-2 text-[13px]", cls)}>
      {children}
    </p>
  );
}
