import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly counts from 0 up to `value` whenever visible in the viewport.
 * Resets when scrolled completely out of view so revisiting sections replays the count-up.
 */
export default function AnimatedNumber({
  value,
  duration = 1200,
  delay = 0,
  decimals = 0,
  prefix = '',
  suffix = '',
  formatter = null,
  startImmediately = false,
  replayOnScroll = true,
  className = '',
}) {
  const numericTarget = Number.isFinite(Number(value)) ? Number(value) : 0;
  const spanRef = useRef(null);
  const currentValueRef = useRef(0);
  const isInViewRef = useRef(startImmediately);
  const lastCycleRef = useRef(0);
  const [animState, setAnimState] = useState({
    active: startImmediately,
    cycle: startImmediately ? 1 : 0,
  });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const node = spanRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      isInViewRef.current = true;
      setAnimState((prev) => (prev.active ? prev : { active: true, cycle: prev.cycle + 1 }));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting && entry.intersectionRatio >= 0.05) {
          if (!isInViewRef.current) {
            isInViewRef.current = true;
            currentValueRef.current = 0;
            setDisplayValue(0);
            setAnimState((prev) => ({ active: true, cycle: prev.cycle + 1 }));
          }
          if (!replayOnScroll) {
            observer.disconnect();
          }
        } else if (!entry.isIntersecting && replayOnScroll && isInViewRef.current) {
          isInViewRef.current = false;
          currentValueRef.current = 0;
          setDisplayValue(0);
          setAnimState((prev) => ({ active: false, cycle: prev.cycle }));
        }
      },
      { threshold: [0, 0.05], rootMargin: '-72px 0px 0px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [replayOnScroll]);

  useEffect(() => {
    if (!animState.active) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isFreshEntry = animState.cycle !== lastCycleRef.current;
    lastCycleRef.current = animState.cycle;
    const fromValue = isFreshEntry ? 0 : currentValueRef.current;

    if (prefersReducedMotion || duration <= 0 || fromValue === numericTarget) {
      currentValueRef.current = numericTarget;
      setDisplayValue(numericTarget);
      return undefined;
    }

    let rafId = null;
    let startTime = null;

    const tick = (now) => {
      if (startTime === null) startTime = now;
      const rawElapsed = now - startTime - Math.max(0, delay);
      if (rawElapsed <= 0) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const progress = Math.min(rawElapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = fromValue + (numericTarget - fromValue) * eased;
      currentValueRef.current = next;
      setDisplayValue(next);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentValueRef.current = numericTarget;
        setDisplayValue(numericTarget);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [animState, numericTarget, duration, delay]);

  const formatted = formatter
    ? formatter(displayValue)
    : decimals > 0
      ? displayValue.toFixed(decimals)
      : Math.round(displayValue).toLocaleString('en-IN');

  return (
    <span
      ref={spanRef}
      className={`tabular-nums ${className}`.trim()}
      style={{ display: 'inline-block' }}
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
