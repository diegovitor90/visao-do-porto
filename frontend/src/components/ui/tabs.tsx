"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const list = "inline-flex h-9 w-fit items-center gap-0.5 rounded-full bg-muted p-1 text-muted-foreground";
const trigger =
  "inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[0.8125rem] font-medium outline-none " +
  "transition-[color,background-color,box-shadow] duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";
const active = "bg-primary/20 text-foreground shadow-soft-sm";

/** Abas segmentadas controladas (Preview/Code da skill). */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode }[];
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className={list}>
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          type="button"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(trigger, value === o.value && active)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Mesma aparência, navegando por rota. */
export function SegmentedLinks({ items, current }: { items: { href: string; label: ReactNode }[]; current: string }) {
  return (
    <nav className={list}>
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={current === i.href ? "page" : undefined} className={cn(trigger, current === i.href && active)}>
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
