import { useIsomorphicEffect } from '@mantine/hooks';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Changes smaller than this many points are applied at once */
const MIN_ANIMATED_DELTA = 5;

/** `cubic-bezier(0.2, 0, 0, 1)` */
export function easePosition(progress: number) {
  if (progress <= 0) {
    return 0;
  }
  if (progress >= 1) {
    return 1;
  }

  // x(t) = 0.6t(1 - t)² + t³ and y(t) = 3t²(1 - t) + t³, x is monotonic: bisect it
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i += 1) {
    const t = (low + high) / 2;
    if (0.6 * t * (1 - t) ** 2 + t ** 3 < progress) {
      low = t;
    } else {
      high = t;
    }
  }

  const t = (low + high) / 2;
  return 3 * t ** 2 * (1 - t) + t ** 3;
}

interface UseAnimatedPositionOptions {
  /** Duration of a change in ms, 0 to apply changes at once */
  duration: number;

  /** Changes are applied at once, unless they were announced with `animateNext` */
  instant: boolean;

  /** No change is ever animated */
  disabled: boolean;
}

interface Tween {
  from: number;
  start: number;
  duration: number;

  /** Keeps its end time when the target moves, so a drag catches up with the pointer */
  follow: boolean;
}

/** The position to draw: follows `position`, with an animation when the change asks for one */
export function useAnimatedPosition(
  position: number,
  { duration, instant, disabled }: UseAnimatedPositionOptions
) {
  const [animated, setAnimated] = useState<number | null>(null);
  const displayed = animated ?? position;

  const displayedRef = useRef(displayed);
  const targetRef = useRef(position);
  const tweenRef = useRef<Tween | null>(null);
  const frameRef = useRef(0);
  const nextRef = useRef<{ ms: number; follow: boolean } | null>(null);

  const stop = useCallback(() => {
    if (tweenRef.current) {
      cancelAnimationFrame(frameRef.current);
      tweenRef.current = null;
      setAnimated(null);
    }
  }, []);

  /**
   * Animates the coming change to `target` over `ms`, whatever its size; `null` is a plain change.
   * With `follow` the instant changes that come next move the end of the animation, without it
   * they replace it.
   */
  const animateNext = useCallback((ms: number | null, target: number, follow = false) => {
    // No change is coming when the position is already there
    nextRef.current = ms === null || target === targetRef.current ? null : { ms, follow };
  }, []);

  useIsomorphicEffect(() => {
    if (targetRef.current === position) {
      return;
    }
    targetRef.current = position;

    const requested = nextRef.current;
    nextRef.current = null;

    if (requested === null && tweenRef.current?.follow && instant) {
      return;
    }

    const from = displayedRef.current;
    const ms = requested?.ms ?? (instant ? 0 : duration);
    const isSmall = requested === null && Math.abs(position - from) < MIN_ANIMATED_DELTA;

    stop();
    if (disabled || ms <= 0 || isSmall) {
      return;
    }

    tweenRef.current = {
      from,
      start: performance.now(),
      duration: ms,
      follow: requested?.follow ?? false,
    };
    setAnimated(from);

    const frame = (now: number) => {
      const tween = tweenRef.current;
      if (!tween) {
        return;
      }

      const progress = (now - tween.start) / tween.duration;
      if (progress >= 1) {
        tweenRef.current = null;
        setAnimated(null);
        return;
      }

      setAnimated(tween.from + (targetRef.current - tween.from) * easePosition(progress));
      frameRef.current = requestAnimationFrame(frame);
    };
    frameRef.current = requestAnimationFrame(frame);
  }, [position, duration, instant, disabled, stop]);

  // Reduced motion can be turned on halfway through an animation
  useIsomorphicEffect(() => {
    if (disabled) {
      stop();
    }
  }, [disabled, stop]);

  // After the first effect, which needs the position drawn before this render
  useIsomorphicEffect(() => {
    displayedRef.current = displayed;
  });

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  return { displayed, animateNext, stop };
}
