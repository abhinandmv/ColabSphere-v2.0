import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type RevealDirection = "up" | "down" | "left" | "right" | "scale" | "none";

interface RevealProps {
  children: ReactNode;
  /** Entrance direction. Defaults to a gentle rise. */
  direction?: RevealDirection;
  /** Transition delay in ms (for staggering siblings). */
  delay?: number;
  /** Transition duration in ms. */
  duration?: number;
  className?: string;
  threshold?: number;
  /** Reveal every time it enters the viewport (default: once). */
  once?: boolean;
}

const hiddenByDirection: Record<RevealDirection, string> = {
  up: "opacity-0 translate-y-8",
  down: "opacity-0 -translate-y-8",
  left: "opacity-0 -translate-x-8",
  right: "opacity-0 translate-x-8",
  scale: "opacity-0 scale-[0.96]",
  none: "opacity-0",
};

/**
 * Scroll-reveal wrapper. Children animate into place the first time the
 * element enters the viewport. Pairs with the global prefers-reduced-motion
 * override in index.css, which disables the transform/opacity transition.
 */
const Reveal = ({
  children,
  direction = "up",
  delay = 0,
  duration = 700,
  className,
  threshold = 0.15,
  once = true,
}: RevealProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) observer.unobserve(element);
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, once]);

  return (
    <div
      ref={ref}
      className={cn(
        "transition-all ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform",
        isVisible ? "opacity-100 translate-y-0 translate-x-0 scale-100" : hiddenByDirection[direction],
        className
      )}
      style={{ transitionDelay: `${delay}ms`, transitionDuration: `${duration}ms` }}
    >
      {children}
    </div>
  );
};

export default Reveal;
