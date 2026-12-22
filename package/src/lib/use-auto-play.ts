import { useCallback, useEffect, useRef } from 'react';
import { clampNumber } from './compare-geometry';

export type CompareAutoPlayEasing = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'spring';

/** Auto-play waits this long after an interaction, in ms */
const RESUME_DELAY = 2000;

/** A frame that took longer (a throttled tab, a long task) counts as this many ms */
const MAX_FRAME_DELTA = 250;

/**
 * Easing multiplier based on the normalized position in the range (0-1).
 * Base 0.3 = minimum 30% speed to prevent stalling at the edges.
 * Range 1.7 = reaches 2.0x at peak (0.3 + 1.7). Spring uses 0.2/1.8 for a wider range.
 */
function getEasingMultiplier(easing: CompareAutoPlayEasing, t: number): number {
  switch (easing) {
    case 'ease-in':
      return 0.3 + 1.7 * t * t;
    case 'ease-out':
      return 0.3 + 1.7 * (1 - (1 - t) * (1 - t));
    case 'ease-in-out':
      return 0.3 + 1.7 * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
    case 'spring': {
      const center = Math.abs(t - 0.5) * 2;
      return 0.2 + 1.8 * (1 - center * center);
    }
    default:
      return 1;
  }
}

interface UseAutoPlayOptions {
  active: boolean;
  position: number;
  setPosition: (position: number) => void;
  min: number;
  max: number;
  speed: number;
  easing: CompareAutoPlayEasing;
  dwell: number;
  rootRef: React.RefObject<HTMLElement | null>;

  /** Read on every frame: the position stays put while it returns `true` */
  isPaused: () => boolean;
}

/** Sweeps the position back and forth between two bounds */
export function useAutoPlay({
  active,
  position,
  setPosition,
  min,
  max,
  speed,
  easing,
  dwell,
  rootRef,
  isPaused,
}: UseAutoPlayOptions) {
  const directionRef = useRef(1);
  const positionRef = useRef(position);
  const resumeAtRef = useRef(-Infinity);

  // Kept in refs, so that the loop restarts only when an auto-play option changes
  const setPositionRef = useRef(setPosition);
  setPositionRef.current = setPosition;
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  const isHeld = useCallback(
    () => performance.now() < resumeAtRef.current || isPausedRef.current(),
    []
  );

  // Changes from the outside. While the loop runs a small difference is its own value,
  // rounded by a controlled parent: taking it back would stall a slow sweep
  useEffect(() => {
    if (!active || isHeld() || Math.abs(position - positionRef.current) > 0.75) {
      positionRef.current = position;
    }
  }, [active, position, isHeld]);

  useEffect(() => {
    if (!active) {
      return undefined;
    }

    // Clamp to 1-99, so a strip of each section always shows
    const lower = Math.max(min, 1);
    const upper = Math.max(lower, Math.min(max, 99));
    // Convert speed (1-100) to ms per 1%: speed 100 → 5ms, speed 1 → 104ms
    const msPerPercent = 105 - clampNumber(speed, 1, 100);

    let frame = 0;
    let lastTime = 0;
    let dwellUntil = 0;

    const animate = (now: number) => {
      const delta = clampNumber(now - lastTime, 0, MAX_FRAME_DELTA);
      lastTime = now;
      frame = requestAnimationFrame(animate);

      if (now < dwellUntil || isHeld()) {
        return;
      }

      const range = upper - lower;
      const progress = range > 0 ? clampNumber((positionRef.current - lower) / range, 0, 1) : 0.5;
      const step = (delta / msPerPercent) * getEasingMultiplier(easing, progress);
      let next = positionRef.current + step * directionRef.current;

      if (next >= upper) {
        next = upper;
        directionRef.current = -1;
        dwellUntil = now + dwell;
      } else if (next <= lower) {
        next = lower;
        directionRef.current = 1;
        dwellUntil = now + dwell;
      }

      if (next !== positionRef.current) {
        positionRef.current = next;
        setPositionRef.current(next);
      }
    };

    const start = () => {
      if (!frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(animate);
      }
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    if (typeof IntersectionObserver === 'undefined' || !rootRef.current) {
      start();
      return stop;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries[entries.length - 1].isIntersecting) {
        start();
      } else {
        stop();
      }
    });
    observer.observe(rootRef.current);

    return () => {
      observer.disconnect();
      stop();
    };
  }, [active, min, max, speed, easing, dwell, rootRef, isHeld]);

  /** Keeps the position put for a while after an interaction */
  const hold = useCallback(() => {
    resumeAtRef.current = performance.now() + RESUME_DELAY;
  }, []);

  return { hold };
}
