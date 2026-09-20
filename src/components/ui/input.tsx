import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          // Layout — editorial 2px radius
          "flex h-10 w-full rounded-sm px-3 py-2 text-sm",
          // Surface
          "bg-card border border-border",
          // Text
          "text-foreground placeholder:text-muted-foreground",
          // Ring / focus — terracotta
          "ring-offset-background focus-visible:outline-none",
          "focus-visible:border-terracotta focus-visible:ring-2 focus-visible:ring-terracotta/25 focus-visible:ring-offset-0",
          // File inputs
          "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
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
