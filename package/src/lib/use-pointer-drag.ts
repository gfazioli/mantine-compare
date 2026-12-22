import { useCallback, useEffect, useRef, useState } from 'react';

interface Coordinates {
  clientX: number;
  clientY: number;
}

interface UsePointerDragOptions {
  /** Called at most once per animation frame, and with the last coordinates when the drag ends */
  onMove: (clientX: number, clientY: number) => void;
  onEnd: () => void;
}

/** How far a finger moves before it is a drag or a scroll, in px */
const TOUCH_SLOP = 6;

function findTouch(touches: TouchList | undefined, id: number | null) {
  return Array.from(touches ?? []).find((touch) => touch.identifier === id);
}

type DocumentListeners = {
  [K in keyof DocumentEventMap]?: (event: DocumentEventMap[K]) => void;
};

/** Listens on the document, returns the function that removes the listeners */
function listen(listeners: DocumentListeners) {
  const entries = Object.entries(listeners) as Array<[string, EventListener]>;
  entries.forEach(([type, listener]) =>
    document.addEventListener(type, listener, { passive: true })
  );
  return () => entries.forEach(([type, listener]) => document.removeEventListener(type, listener));
}

/** Follows the mouse or one finger on the whole document, from `start` until the release */
export function usePointerDrag(options: UsePointerDragOptions) {
  const [dragging, setDragging] = useState(false);
  const draggingRef = useRef(false);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const frameRef = useRef(0);
  const pendingRef = useRef<Coordinates | null>(null);
  const unbindRef = useRef<(() => void) | null>(null);
  const unbindPressRef = useRef<(() => void) | null>(null);

  /** Drops the queued move */
  const discard = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    pendingRef.current = null;
  }, []);

  /** Applies the queued move now */
  const flush = useCallback(() => {
    const pending = pendingRef.current;
    discard();
    if (pending) {
      optionsRef.current.onMove(pending.clientX, pending.clientY);
    }
  }, [discard]);

  /** Queues a move for the next animation frame, where only the last one counts */
  const schedule = useCallback(
    ({ clientX, clientY }: Coordinates) => {
      pendingRef.current = { clientX, clientY };
      if (!frameRef.current) {
        frameRef.current = requestAnimationFrame(flush);
      }
    },
    [flush]
  );

  const end = useCallback(() => {
    // A finger may still be waiting to become a press
    unbindPressRef.current?.();
    if (!draggingRef.current) {
      return;
    }
    unbindRef.current?.();
    unbindRef.current = null;
    flush();
    draggingRef.current = false;
    setDragging(false);
    optionsRef.current.onEnd();
  }, [flush]);

  const start = useCallback(
    (event: MouseEvent | TouchEvent) => {
      if (draggingRef.current) {
        return;
      }

      if ('touches' in event) {
        const id = event.changedTouches?.[0]?.identifier ?? null;
        const handleMove = (e: TouchEvent) => {
          const touch = findTouch(e.touches, id) ?? e.touches[0];
          if (touch) {
            schedule(touch);
          }
        };
        const handleEnd = (e: TouchEvent) => {
          // Another finger left the screen
          if (!findTouch(e.touches, id)) {
            end();
          }
        };
        unbindRef.current = listen({
          touchmove: handleMove,
          touchend: handleEnd,
          touchcancel: handleEnd,
        });
      } else {
        unbindRef.current = listen({ mousemove: schedule, mouseup: end });
      }

      draggingRef.current = true;
      setDragging(true);
    },
    [schedule, end]
  );

  /**
   * Waits to know what a finger on the content is doing. A tap, or a move along `axis`, calls
   * `onPress` and becomes a drag. A scroll of the page or a second finger does nothing.
   */
  const startTouchPress = useCallback(
    (event: TouchEvent, axis: 'x' | 'y', onPress: (point: Coordinates) => void) => {
      unbindPressRef.current?.();
      const origin = event.changedTouches?.[0];
      if (!origin || event.touches.length > 1) {
        return;
      }

      const press = (point: Coordinates) => {
        unbindPressRef.current?.();
        start(event);
        onPress(point);
      };
      const handleMove = (e: TouchEvent) => {
        const touch = findTouch(e.touches, origin.identifier);
        if (!touch) {
          return;
        }
        const x = Math.abs(touch.clientX - origin.clientX);
        const y = Math.abs(touch.clientY - origin.clientY);
        if (Math.max(x, y) < TOUCH_SLOP) {
          return;
        }
        if (axis === 'x' ? x >= y : y >= x) {
          press(touch);
        } else {
          unbindPressRef.current?.();
        }
      };
      const cancel = () => unbindPressRef.current?.();
      const handleStart = (e: TouchEvent) => {
        // This also sees the touch that got here: a second finger is what cancels
        if (e.touches.length > 1) {
          cancel();
        }
      };
      const handleEnd = (e: TouchEvent) => {
        if (findTouch(e.touches, origin.identifier)) {
          return;
        }
        press(origin);
        end();
      };

      const unbind = listen({
        touchstart: handleStart,
        touchmove: handleMove,
        touchend: handleEnd,
        touchcancel: cancel,
      });
      unbindPressRef.current = () => {
        unbindPressRef.current = null;
        unbind();
      };
    },
    [start, end]
  );

  useEffect(
    () => () => {
      unbindPressRef.current?.();
      unbindRef.current?.();
      unbindRef.current = null;
      draggingRef.current = false;
      discard();
    },
    [discard]
  );

  return { dragging, draggingRef, start, startTouchPress, end, schedule, flush, discard };
}
