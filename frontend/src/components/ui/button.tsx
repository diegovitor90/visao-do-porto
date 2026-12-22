import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "link";
type Size = "sm" | "md" | "lg";

const base =
  "group inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium outline-none select-none " +
  "transition-[transform,background-color,box-shadow,color] duration-150 ease-out active:scale-[0.99] motion-reduce:active:scale-100 " +
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
  "disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45";

const sizes: Record<Size, string> = {
  sm: "h-8 px-3.5 text-[13px]",
  md: "h-9 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "bg-background text-foreground shadow-soft hover:bg-muted/80 hover:shadow-soft-md",
  ghost: "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
  danger: "bg-rose-500/12 text-rose-700 dark:text-rose-300 shadow-[0_0_0_1px_rgb(244_63_94/0.35)] hover:bg-rose-500/20",
  link: "!h-auto !px-0 rounded-md text-muted-foreground hover:text-foreground hover:underline underline-offset-4",
};

interface Common {
  variant?: Variant;
  size?: Size;
  arrow?: "right" | "external";
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

function Inner({ icon, arrow, children }: Pick<Common, "icon" | "arrow" | "children">) {
  return (
    <>
      {icon}
      {children}
      {arrow === "right" && (
        <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0" />
      )}
      {arrow === "external" && (
        <>
          <ArrowUpRight className="size-4" />
          <span className="sr-only">(abre em nova aba)</span>
        </>
      )}
    </>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  arrow,
  icon,
  className,
  children,
  type = "button",
  ...rest
}: Common & Omit<ComponentProps<"button">, "children">) {
  return (
    <button
      type={type}
      className={cn(base, sizes[size], variants[variant], arrow === "right" && size === "lg" && "pr-[1.375rem]", className)}
      {...rest}
    >
      <Inner icon={icon} arrow={arrow}>
        {children}
      </Inner>
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  arrow,
  icon,
  className,
  children,
  external,
}: Common & { href: string; external?: boolean }) {
  const cls = cn(base, sizes[size], variants[variant], className);
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        <Inner icon={icon} arrow="external">
          {children}
        </Inner>
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      <Inner icon={icon} arrow={arrow}>
        {children}
      </Inner>
    </Link>
  );
}
