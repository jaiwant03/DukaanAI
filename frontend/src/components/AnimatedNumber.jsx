import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly counts from 0 (or current displayed value) up to `value` once visible in viewport.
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
  const currentValueRef = useRef(0);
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
      { threshold: 0.01, rootMargin: '40px 0px' }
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

    const fromValue = currentValueRef.current;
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
  }, [hasEntered, numericTarget, duration, delay]);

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
