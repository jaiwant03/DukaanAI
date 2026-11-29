import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly counts from 0 (or previous value) up to `value` once visible in viewport.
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
  className = '',
}) {
  const numericTarget = Number.isFinite(Number(value)) ? Number(value) : 0;
  const spanRef = useRef(null);
  const prevTargetRef = useRef(0);
  const [hasEntered, setHasEntered] = useState(startImmediately);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (startImmediately || hasEntered) return undefined;
    const node = spanRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasEntered, startImmediately]);

  useEffect(() => {
    if (!hasEntered) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const fromValue = prevTargetRef.current;
    if (prefersReducedMotion || duration <= 0 || fromValue === numericTarget) {
      prevTargetRef.current = numericTarget;
      setDisplayValue(numericTarget);
      return undefined;
    }

    let rafId = null;
    let timerId = null;
    let startTime = null;

    const tick = (now) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = fromValue + (numericTarget - fromValue) * eased;
      setDisplayValue(current);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        prevTargetRef.current = numericTarget;
        setDisplayValue(numericTarget);
      }
    };

    if (delay > 0) {
      timerId = window.setTimeout(() => {
        rafId = window.requestAnimationFrame(tick);
      }, delay);
    } else {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [hasEntered, numericTarget, duration, delay]);

  const formatted = formatter
    ? formatter(displayValue)
    : decimals > 0
      ? displayValue.toFixed(decimals)
      : Math.round(displayValue).toLocaleString('en-IN');

  return (
    <span ref={spanRef} className={`tabular-nums ${className}`.trim()}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
