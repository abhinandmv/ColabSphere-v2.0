import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  // base — pill shape, tight padding, small caps feel
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 select-none",
  {
    variants: {
      variant: {
        // ── Default: stone/zinc ───────────────────────────────────────
        default:
          "bg-stone-100 text-stone-900 border border-stone-200 hover:bg-stone-200 dark:bg-zinc-800/70 dark:text-zinc-300 dark:border-zinc-700/60 dark:hover:bg-zinc-800",
        // ── Secondary: slightly more muted ────────────────────────────
        secondary:
          "bg-stone-50 text-stone-500 border border-stone-200 hover:bg-stone-100 dark:bg-zinc-900/80 dark:text-zinc-400 dark:border-zinc-800/80 dark:hover:bg-zinc-800/60",
        // ── Destructive ───────────────────────────────────────────────
        destructive:
          "bg-red-100 text-red-600 border border-red-200 hover:bg-red-200 dark:bg-red-950/60 dark:text-red-400 dark:border-red-900/50 dark:hover:bg-red-950/80",
        // ── Outline: border only ──────────────────────────────────────
        outline:
          "text-stone-700 border border-stone-300 bg-transparent hover:bg-stone-100 dark:text-zinc-300 dark:border-zinc-700 dark:hover:bg-zinc-800/40",
        // ── Accent: purple glow, use on featured/highlighted items ────
        accent:
          "bg-violet-100 text-violet-700 border border-violet-200 hover:bg-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/50 dark:hover:bg-violet-950/80",
        // ── Success ───────────────────────────────────────────────────
        success:
          "bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-900/50",
        // ── Warning ───────────────────────────────────────────────────
        warning:
          "bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-900/50",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
