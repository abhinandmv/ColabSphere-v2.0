import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  // ── Base ─────────────────────────────────────────────────────────────────
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  {
    variants: {
      variant: {
        // ── Default: dark zinc fill with a thin zinc-700 border ─────────────
        // The gradient border effect is applied via the `.btn-gradient-border`
        // CSS class defined in index.css (uses a pseudo-element approach that
        // is more reliable than Tailwind arbitrary mask values).
        default:
          "bg-stone-900 text-stone-50 border border-stone-800 hover:bg-stone-800 dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-700 shadow-sm dark:hover:bg-zinc-800 dark:hover:border-zinc-600 active:scale-[0.98]",

        // ── Destructive ──────────────────────────────────────────────────────
        destructive:
          "bg-red-100 text-red-600 border border-red-200 hover:bg-red-200 dark:bg-red-950/60 dark:text-red-400 dark:border-red-900/60 dark:hover:bg-red-900/50 dark:hover:text-red-300",

        // ── Outline: transparent bg, zinc border ─────────────────────────────
        outline:
          "border border-stone-300 bg-transparent text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:border-zinc-600 dark:hover:text-zinc-100",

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
