import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  // base — square shape, tight padding, small caps feel
  "inline-flex items-center rounded-sm border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-1 focus:ring-ring",
  {
    variants: {
      variant: {
        // ── Default: warm neutral surface ─────────────────────────────
        default:
          "bg-secondary text-secondary-foreground border-border hover:bg-accent/10",

        // ── Secondary: more muted ─────────────────────────────────────
        secondary:
          "bg-transparent text-muted-foreground border-border hover:bg-foreground/5",

        // ── Destructive ───────────────────────────────────────────────
        destructive:
          "bg-destructive/10 text-destructive border border-destructive/30 hover:bg-destructive/20",

        // ── Outline: border only ──────────────────────────────────────
        outline:
          "text-foreground border-border bg-transparent hover:bg-foreground/5",

        // ── Accent: terracotta highlight ──────────────────────────────
        accent:
          "bg-terracotta/10 text-terracotta border border-terracotta/30 hover:bg-terracotta/20",

        // ── Success ───────────────────────────────────────────────────
        success:
          "bg-success/10 text-success border border-success/30",

        // ── Warning ───────────────────────────────────────────────────
        warning:
          "bg-warning/10 text-warning border border-warning/30",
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
