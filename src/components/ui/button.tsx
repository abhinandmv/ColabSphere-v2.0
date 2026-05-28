import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-sans text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        editorial: "btn-editorial",
        terracotta: "btn-terracotta",
        "outline-editorial": "btn-outline-editorial",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        // ── Secondary: slightly elevated zinc surface ─────────────────────────
        secondary:
          "bg-stone-100 text-stone-900 border border-stone-200 hover:bg-stone-200 dark:bg-zinc-800/60 dark:text-zinc-300 dark:border-zinc-700/60 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",

        // ── Ghost: no border, minimal ─────────────────────────────────────────
        ghost:
          "bg-transparent text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-200",

        // ── Link ──────────────────────────────────────────────────────────────
        link: "text-violet-600 dark:text-violet-400 underline-offset-4 hover:underline hover:text-violet-700 dark:hover:text-violet-300",

        // ── Gradient: filled violet→blue (hero CTAs only, use sparingly) ──────
        gradient:
          "text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 shadow-[0_0_20px_-6px_rgba(124,58,237,0.5)] hover:shadow-[0_0_28px_-4px_rgba(124,58,237,0.7)] active:scale-[0.98] border-0",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm:      "h-9 rounded-lg px-4 text-xs",
        lg:      "h-12 rounded-xl px-8 text-base",
        xl:      "h-14 rounded-xl px-10 text-lg",
        icon:    "h-10 w-10 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
