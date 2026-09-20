import { useEffect, useRef, useState, useCallback } from "react";

interface ScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

/**
 * Hook that observes an element and returns whether it is visible in the viewport.
 * Perfect for triggering entrance animations on scroll.
 *
 * Uses a callback ref (not a RefObject) so observation correctly (re)attaches
 * when the element mounts LATER than the page — e.g. a grid that only renders
 * after its data finishes loading. With a plain ref, the effect would run once
 * at page mount, find no element, and the content would stay at opacity:0
 * forever (invisible but clickable).
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: ScrollRevealOptions = {}
) {
  const { threshold = 0.15, rootMargin = "0px 0px -40px 0px", triggerOnce = true } = options;
  const [element, setElement] = useState<T | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const ref = useCallback((node: T | null) => setElement(node), []);

  useEffect(() => {
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (triggerOnce) {
            observer.unobserve(element);
          }
        } else if (!triggerOnce) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [element, threshold, rootMargin, triggerOnce]);

  return { ref, isVisible };
}

/**
 * Hook for staggered children animations.
 * Returns a ref for the container and a function to get delay for each child index.
 */
export function useStaggerReveal<T extends HTMLElement = HTMLDivElement>(
  options: ScrollRevealOptions & { staggerDelay?: number } = {}
) {
  const { staggerDelay = 80, ...scrollOptions } = options;
  const { ref, isVisible } = useScrollReveal<T>(scrollOptions);

  const getDelay = useCallback(
    (index: number) => ({
      transitionDelay: `${index * staggerDelay}ms`,
    }),
    [staggerDelay]
  );

  return { ref, isVisible, getDelay };
}

/**
 * Hook for counting up numbers when they become visible.
 */
export function useCountUp(
  end: number,
  duration: number = 2000,
  isVisible: boolean = true
) {
  const [count, setCount] = useState(0);
  const hasRun = useRef(false);

  useEffect(() => {
    if (!isVisible || hasRun.current) return;
    hasRun.current = true;

    let startTime: number;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [end, duration, isVisible]);

  return count;
}
