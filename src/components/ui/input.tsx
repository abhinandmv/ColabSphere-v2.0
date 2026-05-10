import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          // Layout
          "flex h-10 w-full rounded-lg px-3 py-2 text-sm",
          // Dark surface
          "bg-background border border-border dark:bg-zinc-900/60 dark:border-zinc-700/80",
          // Text
          "text-foreground placeholder:text-muted-foreground dark:text-zinc-100 dark:placeholder:text-zinc-500",
          // Ring / focus
          "ring-offset-background focus-visible:outline-none",
          "focus-visible:border-violet-500/70 focus-visible:ring-2 focus-visible:ring-violet-500/30 focus-visible:ring-offset-0",
          // File inputs
          "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground dark:file:text-zinc-300",
          // Disabled
          "disabled:cursor-not-allowed disabled:opacity-40",
          // Transition
          "transition-colors duration-200",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
