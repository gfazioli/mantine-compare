import { render as renderWithMantine, tests } from '@mantine-tests/core';
import { DEFAULT_THEME, MantineProvider } from '@mantine/core';
import { act, createEvent, fireEvent, render as rtlRender } from '@testing-library/react';
import React from 'react';
import { Compare, type CompareProps } from './Compare';

const WIDTH = 400;
const HEIGHT = 200;

const base = {
  leftSection: <a href="#left">Left link</a>,
  rightSection: <a href="#right">Right link</a>,
};

function mockMedia(reducedMotion: boolean) {
  (window.matchMedia as jest.Mock).mockImplementation((query: string) => ({
    matches: reducedMotion && query.includes('prefers-reduced-motion'),
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
}

function advance(ms: number) {
  act(() => {
    jest.advanceTimersByTime(ms);
  });
}

function setup(props: Partial<CompareProps> = {}, theme = {}) {
  const wrap = (extra: Partial<CompareProps>) => (
    <MantineProvider theme={theme} env="test">
      <Compare {...base} {...props} {...extra} />
    </MantineProvider>
  );
  const result = rtlRender(wrap({}));
  advance(20);

  const root = result.container.querySelector('[data-variant]') as HTMLElement;
  const slider = root.querySelector('[role="slider"]') as HTMLElement;
  const one = (name: string) => root.querySelector<HTMLElement>(`.mantine-Compare-${name}`)!;

  return {
    ...result,
    root,
    slider,
    one,
    button: one('sliderButton'),
    update: (extra: Partial<CompareProps>) => result.rerender(wrap(extra)),
    /** The position on screen, whatever the target is */
    drawn: () => parseFloat(root.style.getPropertyValue('--compare-split-position')),
    value: () => Number(slider.getAttribute('aria-valuenow')),
  };
}

const touch = (clientX: number, clientY = 100, identifier = 1) =>
  ({ identifier, clientX, clientY }) as unknown as Touch;

describe('Compare interactions', () => {
  const originalResizeObserver = window.ResizeObserver;

  beforeEach(() => {
    jest.useFakeTimers();
    mockMedia(false);
    window.ResizeObserver = class {
      constructor(private callback: ResizeObserverCallback) {}
      observe(element: Element) {
        const isRoot = element.hasAttribute('data-variant');
        const size = isRoot ? { inlineSize: WIDTH, blockSize: HEIGHT } : undefined;
        if (size) {
          this.callback(
            [{ borderBoxSize: [size], contentRect: {} } as unknown as ResizeObserverEntry],
            this
          );
        }
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      right: WIDTH,
      bottom: HEIGHT,
      width: WIDTH,
      height: HEIGHT,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
  });

  afterEach(() => {
    window.ResizeObserver = originalResizeObserver;
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('measures once with an inline ref, which changes at every render of the parent', () => {
    const observe = jest.spyOn(window.ResizeObserver.prototype, 'observe');
    const nodes: Array<HTMLDivElement | null> = [];
    const { root, update, unmount } = setup({ ref: (node) => void nodes.push(node) });
    const measures = observe.mock.calls.length;
    const next: Array<HTMLDivElement | null> = [];
    update({ ref: (node) => void next.push(node) });
    advance(100);
    expect(observe).toHaveBeenCalledTimes(measures);
    expect(nodes).toEqual([root, null]);
    expect(next).toEqual([root]);
    unmount();
    expect(next).toEqual([root, null]);
  });

  describe('drag', () => {
    it('moves at most once per frame and ends on the last coordinates', () => {
      const onPositionChange = jest.fn();
      const { slider, value } = setup({ onPositionChange });

      fireEvent.mouseDown(slider);
      fireEvent.mouseMove(document, { clientX: 100, clientY: 0 });
      fireEvent.mouseMove(document, { clientX: 120, clientY: 0 });
      fireEvent.mouseMove(document, { clientX: 140, clientY: 0 });
      expect(onPositionChange).not.toHaveBeenCalled();
      advance(17);
      expect(onPositionChange.mock.calls).toEqual([[35]]);

      fireEvent.mouseMove(document, { clientX: 300, clientY: 0 });
      fireEvent.mouseUp(document);
      expect(onPositionChange.mock.calls).toEqual([[35], [75]]);
      expect(value()).toBe(75);

      fireEvent.mouseMove(document, { clientX: 10, clientY: 0 });
      advance(50);
      expect(value()).toBe(75);
    });

    it('reaches 0 and 100 at the edges of the box', () => {
      const { slider, value } = setup();
      fireEvent.mouseDown(slider);
      fireEvent.mouseMove(document, { clientX: -50, clientY: 0 });
      advance(17);
      expect(value()).toBe(0);
      fireEvent.mouseMove(document, { clientX: 900, clientY: 0 });
      advance(17);
      expect(value()).toBe(100);
    });

    it('ignores the secondary mouse button', () => {
      const { slider, root } = setup();
      fireEvent.mouseDown(slider, { button: 2 });
      expect(root).not.toHaveAttribute('data-dragging');
    });

    it.each(['touchEnd', 'touchCancel'] as const)('%s ends a touch drag', (release) => {
      const onPositionChange = jest.fn();
      const { slider, root } = setup({ onPositionChange });

      fireEvent.touchStart(slider, { touches: [touch(200)], changedTouches: [touch(200)] });
      expect(root).toHaveAttribute('data-dragging');
      fireEvent.touchMove(document, { touches: [touch(120)] });
      advance(17);
      expect(onPositionChange).toHaveBeenLastCalledWith(30);

      fireEvent[release](document, { touches: [], changedTouches: [touch(120)] });
      expect(root).not.toHaveAttribute('data-dragging');

      onPositionChange.mockClear();
      fireEvent.touchMove(document, { touches: [touch(360)] });
      advance(50);
      expect(onPositionChange).not.toHaveBeenCalled();
    });

    it('keeps following its finger when another one leaves', () => {
      const { slider, value } = setup();
      fireEvent.touchStart(slider, { touches: [touch(200)], changedTouches: [touch(200)] });
      fireEvent.touchEnd(document, { touches: [touch(200)], changedTouches: [touch(5, 5, 2)] });
      fireEvent.touchMove(document, { touches: [touch(5, 5, 2), touch(100)] });
      advance(17);
      expect(value()).toBe(25);
    });

    it('removes every document listener on unmount', () => {
      const added = jest.spyOn(document, 'addEventListener');
      const removed = jest.spyOn(document, 'removeEventListener');
      const onPositionChange = jest.fn();
      const { slider, unmount } = setup({ onPositionChange });
      added.mockClear();
      removed.mockClear();

      fireEvent.touchStart(slider, { touches: [touch(200)], changedTouches: [touch(200)] });
      const ours = added.mock.calls.filter(([type]) => /^touch(move|end|cancel)$/.test(type));
      expect(ours).toHaveLength(3);
      unmount();
      for (const [type, listener] of ours) {
        expect(removed).toHaveBeenCalledWith(type, listener);
      }
    });

    it('stops when the component becomes disabled', () => {
      const { slider, root, update } = setup();
      fireEvent.mouseDown(slider);
      update({ disabled: true });
      expect(root).not.toHaveAttribute('data-dragging');
    });

    it('starts from the handle only with handleOnly', () => {
      const { slider, button, root } = setup({ handleOnly: true });
      expect(root).toHaveAttribute('data-handle-only');
      fireEvent.mouseDown(slider);
      expect(root).not.toHaveAttribute('data-dragging');
      fireEvent.mouseDown(button);
      expect(root).toHaveAttribute('data-dragging');
    });

    it('is cancelled by a consumer handler that prevents the default', () => {
      const { slider, root } = setup({ onMouseDown: (event) => event.preventDefault() });
      fireEvent.mouseDown(slider);
      expect(root).not.toHaveAttribute('data-dragging');
    });
  });

  describe('changePositionOnPress', () => {
    const content = {
      leftSection: (
        <div>
          <p data-testid="plain">Plain</p>
          <button type="button">Button</button>
          <a href="#link">Link</a>
          <input />
          <video controls>
            <track kind="captions" />
          </video>
          <div data-no-compare-drag>
            <span data-testid="opt-out">Opt out</span>
          </div>
        </div>
      ),
    };

    it('moves to the pointer at once, starts a drag and focuses the slider', () => {
      const onPositionChange = jest.fn();
      const { getByTestId, slider, root, drawn } = setup({
        ...content,
        changePositionOnPress: true,
        onPositionChange,
      });
      const focus = jest.spyOn(slider, 'focus');
      const event = createEvent.mouseDown(getByTestId('plain'), { clientX: 120, clientY: 50 });
      fireEvent(getByTestId('plain'), event);

      expect(event.defaultPrevented).toBe(true);
      expect(onPositionChange.mock.calls).toEqual([[30]]);
      expect(focus).toHaveBeenCalledWith({ preventScroll: true, focusVisible: false });
      expect(slider).toHaveFocus();
      expect(root).toHaveAttribute('data-dragging');

      // Eases to the pointer, then follows it
      expect(drawn()).toBe(50);
      advance(60);
      expect(drawn()).toBeGreaterThan(30);
      expect(drawn()).toBeLessThan(50);
      advance(100);
      expect(drawn()).toBe(30);
      fireEvent.mouseMove(document, { clientX: 320, clientY: 50 });
      advance(17);
      expect(drawn()).toBe(80);
    });

    it('works with touch', () => {
      const onPositionChange = jest.fn();
      const { getByTestId } = setup({ ...content, changePositionOnPress: true, onPositionChange });
      const point = { touches: [touch(120)], changedTouches: [touch(120)] };
      fireEvent.touchStart(getByTestId('plain'), point);
      fireEvent.touchMove(document, { touches: [touch(160)] });
      expect(onPositionChange.mock.calls).toEqual([[40]]);
      fireEvent.touchMove(document, { touches: [touch(200)] });
      advance(17);
      expect(onPositionChange).toHaveBeenLastCalledWith(50);
    });

    it('moves to a tap when the finger leaves', () => {
      const onPositionChange = jest.fn();
      const { getByTestId, root, slider } = setup({
        ...content,
        changePositionOnPress: true,
        onPositionChange,
      });
      const point = { touches: [touch(120)], changedTouches: [touch(120)] };
      fireEvent.touchStart(getByTestId('plain'), point);
      expect(onPositionChange).not.toHaveBeenCalled();
      fireEvent.touchEnd(document, { touches: [], changedTouches: [touch(120)] });
      expect(onPositionChange.mock.calls).toEqual([[30]]);
      expect(slider).toHaveFocus();
      expect(root).not.toHaveAttribute('data-dragging');
    });

    it('ignores a second finger that lands and leaves outside', () => {
      const onPositionChange = jest.fn();
      const { getByTestId } = setup({ ...content, changePositionOnPress: true, onPositionChange });
      const point = { touches: [touch(120)], changedTouches: [touch(120)] };
      const second = touch(380, 190, 2);
      fireEvent.touchStart(getByTestId('plain'), point);
      fireEvent.touchStart(document.body, {
        touches: [touch(120), second],
        changedTouches: [second],
      });
      fireEvent.touchEnd(document.body, { touches: [touch(120)], changedTouches: [second] });
      fireEvent.touchEnd(document, { touches: [], changedTouches: [touch(120)] });
      expect(onPositionChange).not.toHaveBeenCalled();
    });

    it('forgets a finger that waits when the component is disabled', () => {
      const onPositionChange = jest.fn();
      const props = { ...content, changePositionOnPress: true, onPositionChange };
      const { getByTestId, update } = setup(props);
      const point = { touches: [touch(120)], changedTouches: [touch(120)] };
      fireEvent.touchStart(getByTestId('plain'), point);
      update({ disabled: true });
      fireEvent.touchEnd(document, { touches: [], changedTouches: [touch(120)] });
      expect(onPositionChange).not.toHaveBeenCalled();
    });

    it.each([
      ['a scroll', () => fireEvent.touchMove(document, { touches: [touch(124, 60)] })],
      ['a scroll the browser takes', () => fireEvent.touchCancel(document, { touches: [] })],
      [
        'a pinch',
        (target: Element) =>
          fireEvent.touchStart(target, {
            touches: [touch(120), touch(200, 100, 2)],
            changedTouches: [touch(200, 100, 2)],
          }),
      ],
    ])('ignores %s', (_name, gesture) => {
      const onPositionChange = jest.fn();
      const { getByTestId, root } = setup({
        ...content,
        changePositionOnPress: true,
        onPositionChange,
      });
      const point = { touches: [touch(120)], changedTouches: [touch(120)] };
      fireEvent.touchStart(getByTestId('plain'), point);
      gesture(getByTestId('plain'));
      fireEvent.touchMove(document, { touches: [touch(300)] });
      fireEvent.touchEnd(document, { touches: [], changedTouches: [touch(300)] });
      advance(17);
      expect(onPositionChange).not.toHaveBeenCalled();
      expect(root).not.toHaveAttribute('data-dragging');
    });

    it('projects the pointer on the normal and respects the bounds', () => {
      const onPositionChange = jest.fn();
      const { getByTestId } = setup({
        ...content,
        angle: 45,
        maxDragBound: 60,
        changePositionOnPress: true,
        onPositionChange,
      });
      // (150, 150) on a 400 × 200 box: (150 + 150) / (400 + 200)
      fireEvent.mouseDown(getByTestId('plain'), { clientX: 150, clientY: 150 });
      expect(onPositionChange.mock.calls[0][0]).toBeCloseTo(50);
      fireEvent.mouseUp(document);
      fireEvent.mouseDown(getByTestId('plain'), { clientX: 390, clientY: 190 });
      expect(onPositionChange).toHaveBeenLastCalledWith(60);
    });

    it('leaves interactive content alone', () => {
      const onPositionChange = jest.fn();
      const { root, getByTestId } = setup({
        ...content,
        changePositionOnPress: true,
        onPositionChange,
      });
      const targets = [
        ...['button', 'a[href="#link"]', 'input', 'video'].map((s) => root.querySelector(s)!),
        getByTestId('opt-out'),
      ];
      for (const target of targets) {
        const event = createEvent.mouseDown(target, { clientX: 120, clientY: 50 });
        fireEvent(target, event);
        expect(event.defaultPrevented).toBe(false);
      }
      expect(onPositionChange).not.toHaveBeenCalled();
      expect(root).not.toHaveAttribute('data-dragging');
    });

    it.each<Partial<CompareProps>>([
      { changePositionOnPress: false },
      { handleOnly: true },
      { disabled: true },
      { variant: 'fixed' },
      { variant: 'hover' },
    ])('does nothing with %o', (props) => {
      const onPositionChange = jest.fn();
      const { getByTestId, root } = setup({
        ...content,
        changePositionOnPress: true,
        onPositionChange,
        ...props,
      });
      fireEvent.mouseDown(getByTestId('plain'), { clientX: 120, clientY: 50 });
      expect(onPositionChange).not.toHaveBeenCalled();
      expect(root).not.toHaveAttribute('data-press-axis');
    });

    it('states the axis that keeps scrolling the page', () => {
      expect(setup({ changePositionOnPress: true }).root).toHaveAttribute('data-press-axis', 'x');
      expect(setup({ changePositionOnPress: true, angle: 90 }).root).toHaveAttribute(
        'data-press-axis',
        'y'
      );
    });
  });

  describe('transition', () => {
    it.each([0, 45, 90])('animates a Shift step at %i°, with the new value at once', (angle) => {
      const onPositionChange = jest.fn();
      const { slider, value, drawn } = setup({ transition: 200, angle, onPositionChange });
      fireEvent.keyDown(slider, { key: 'ArrowRight', shiftKey: true });
      expect(onPositionChange).toHaveBeenCalledWith(60);
      expect(value()).toBe(60);
      expect(drawn()).toBe(50);
      advance(100);
      expect(drawn()).toBeGreaterThan(50);
      expect(drawn()).toBeLessThan(60);
      advance(120);
      expect(drawn()).toBe(60);
    });

    it('applies a 1% step at once', () => {
      const { slider, drawn } = setup({ transition: 200 });
      fireEvent.keyDown(slider, { key: 'ArrowRight' });
      expect(drawn()).toBe(51);
    });

    it('animates a controlled change, and a new target starts from what is on screen', () => {
      const { update, drawn } = setup({ transition: true, position: 20 });
      update({ position: 80 });
      expect(drawn()).toBe(20);
      advance(48);
      const middle = drawn();
      expect(middle).toBeGreaterThan(20);
      expect(middle).toBeLessThan(80);
      update({ position: 10 });
      expect(drawn()).toBe(middle);
      advance(200);
      expect(drawn()).toBe(10);
    });

    it('stays instant while dragging, with hover and without the prop', () => {
      const dragged = setup({ transition: 200 });
      fireEvent.mouseDown(dragged.slider);
      fireEvent.mouseMove(document, { clientX: 40, clientY: 0 });
      advance(17);
      expect(dragged.drawn()).toBe(10);
      fireEvent.mouseUp(document);
      dragged.unmount();

      const hovered = setup({ transition: 200, variant: 'hover' });
      fireEvent.mouseMove(hovered.root, { clientX: 40, clientY: 0 });
      advance(17);
      expect(hovered.drawn()).toBe(10);
      hovered.unmount();

      const plain = setup();
      fireEvent.keyDown(plain.slider, { key: 'End' });
      expect(plain.drawn()).toBe(100);
    });

    it('ends at once when reduced motion is turned on halfway', () => {
      let notify = () => {};
      let reduced = false;
      (window.matchMedia as jest.Mock).mockImplementation((query: string) => ({
        get matches() {
          return reduced && query.includes('prefers-reduced-motion');
        },
        media: query,
        addEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => {
          if (query.includes('prefers-reduced-motion')) {
            notify = () => listener({ matches: reduced });
          }
        },
        removeEventListener: jest.fn(),
      }));
      const { slider, drawn } = setup({ transition: 1000 }, { respectReducedMotion: true });
      fireEvent.keyDown(slider, { key: 'End' });
      advance(100);
      expect(drawn()).toBeLessThan(100);
      reduced = true;
      act(() => notify());
      expect(drawn()).toBe(100);
    });

    it('is instant when the theme respects reduced motion', () => {
      mockMedia(true);
      const { slider, drawn } = setup({ transition: 200 }, { respectReducedMotion: true });
      fireEvent.keyDown(slider, { key: 'End' });
      expect(drawn()).toBe(100);
    });
  });

  describe('auto-play', () => {
    /** Time to go from 50 to 60 is 550ms at the default speed (55ms per point) */
    it('runs at the speed of its formula, without restarting on every frame', () => {
      const cancel = jest.spyOn(window, 'cancelAnimationFrame');
      const { value, drawn } = setup({ autoPlay: true, autoPlaySpeed: 60, defaultPosition: 1 });
      cancel.mockClear();
      const start = drawn();
      // One render per frame, as in a browser
      for (let i = 0; i < 125; i += 1) {
        advance(16);
      }
      // 45ms per point
      expect(drawn() - start).toBeGreaterThan(2000 / 45 - 1);
      expect(drawn() - start).toBeLessThan(2000 / 45 + 1);
      expect(value()).toBeGreaterThan(40);
      expect(cancel).not.toHaveBeenCalled();
    });

    it('goes on with a controlled parent that rounds the position', () => {
      function Rounded() {
        const [position, setPosition] = React.useState(50);
        return (
          <MantineProvider>
            <Compare
              {...base}
              autoPlay
              autoPlaySpeed={1}
              position={position}
              onPositionChange={(next) => setPosition(Math.round(next))}
            />
          </MantineProvider>
        );
      }
      const { getByRole } = rtlRender(<Rounded />);
      advance(2000);
      expect(Number(getByRole('slider').getAttribute('aria-valuenow'))).toBeGreaterThan(60);
    });

    it('pauses on hover, also when the consumer listens to the same events', () => {
      const onMouseEnter = jest.fn();
      const onMouseLeave = jest.fn();
      const onPointerEnter = jest.fn();
      const { root, drawn } = setup({
        autoPlay: true,
        onMouseEnter,
        onMouseLeave,
        onPointerEnter,
      });
      fireEvent.pointerEnter(root);
      fireEvent.mouseEnter(root);
      const paused = drawn();
      advance(500);
      expect(drawn()).toBe(paused);
      fireEvent.pointerLeave(root);
      fireEvent.mouseLeave(root);
      advance(500);
      expect(drawn()).not.toBe(paused);
      expect(onPointerEnter).toHaveBeenCalledTimes(1);
      expect(onMouseEnter).toHaveBeenCalledTimes(1);
      expect(onMouseLeave).toHaveBeenCalledTimes(1);
    });

    it('pauses while the slider has the keyboard focus', () => {
      const { slider, drawn } = setup({ autoPlay: true });
      jest.spyOn(slider, 'matches').mockReturnValue(true);
      fireEvent.focus(slider);
      const paused = drawn();
      advance(5000);
      expect(drawn()).toBe(paused);
      fireEvent.blur(slider);
      advance(500);
      expect(drawn()).not.toBe(paused);
    });

    it.each(['mouse', 'touch'])('resumes 2s after a %s drag, which it never overrides', (type) => {
      const { slider, drawn } = setup({ autoPlay: true });
      jest.spyOn(slider, 'matches').mockReturnValue(false);
      if (type === 'mouse') {
        fireEvent.mouseDown(slider);
        fireEvent.focus(slider);
        fireEvent.mouseMove(document, { clientX: 80, clientY: 0 });
      } else {
        const point = { touches: [touch(200)], changedTouches: [touch(200)] };
        fireEvent.touchStart(slider, point);
        fireEvent.touchMove(document, { touches: [touch(80)] });
      }
      advance(3000);
      expect(drawn()).toBe(20);
      if (type === 'mouse') {
        fireEvent.mouseUp(document);
      } else {
        fireEvent.touchEnd(document, { touches: [], changedTouches: [touch(80)] });
        // The browser sends mouse events after a touch: they are not a hover
        const root = slider.parentElement!;
        const enter = createEvent.pointerOver(root);
        Object.defineProperty(enter, 'pointerType', { value: 'touch' });
        fireEvent(root, enter);
        fireEvent.mouseEnter(root);
      }
      advance(1950);
      expect(drawn()).toBe(20);
      advance(300);
      expect(drawn()).not.toBe(20);
    });

    it('stays paused after an arrow key on a slider focused with the mouse', () => {
      const { slider, drawn } = setup({ autoPlay: true });
      jest.spyOn(slider, 'matches').mockReturnValue(false);
      fireEvent.focus(slider);
      fireEvent.keyDown(slider, { key: 'ArrowRight' });
      const paused = drawn();
      advance(5000);
      expect(drawn()).toBe(paused);
      fireEvent.blur(slider);
      advance(500);
      expect(drawn()).not.toBe(paused);
    });

    it('starts again from a step smaller than a point', () => {
      const { slider, drawn } = setup({ autoPlay: true, autoPlaySpeed: 1, keyboardStep: 0.5 });
      fireEvent.pointerEnter(slider.parentElement!);
      const paused = drawn();
      fireEvent.keyDown(slider, { key: 'ArrowRight' });
      expect(drawn()).toBeCloseTo(paused + 0.5);
      fireEvent.blur(slider);
      fireEvent.pointerLeave(slider.parentElement!);
      // A few frames after the pause, where the loop would still be behind the step
      advance(2030);
      expect(drawn()).toBeGreaterThan(paused + 0.5);
    });

    it('waits 2s after a key press, also when the focus leaves', () => {
      const { slider, value } = setup({ autoPlay: true });
      fireEvent.keyDown(slider, { key: 'Home' });
      fireEvent.blur(slider);
      advance(1950);
      expect(value()).toBe(0);
      advance(300);
      expect(value()).toBeGreaterThan(0);
    });

    it.each(['linear', 'ease-in', 'ease-out', 'ease-in-out', 'spring'] as const)(
      'rests at the end for autoPlayDwell with %s',
      (autoPlayEasing) => {
        const { drawn } = setup({
          autoPlay: true,
          autoPlayDwell: 700,
          autoPlayEasing,
          defaultPosition: 88,
          maxDragBound: 90,
        });
        for (let i = 0; i < 500 && drawn() < 90; i += 1) {
          advance(16);
        }
        expect(drawn()).toBe(90);
        advance(680);
        expect(drawn()).toBe(90);
        advance(60);
        expect(drawn()).toBeLessThan(90);
      }
    );

    it('stops the loop off-screen', () => {
      let notify: (visible: boolean) => void = () => {};
      window.IntersectionObserver = class {
        constructor(callback: IntersectionObserverCallback) {
          notify = (isIntersecting) =>
            callback([{ isIntersecting } as IntersectionObserverEntry], this as never);
        }
        observe() {}
        disconnect() {}
      } as unknown as typeof IntersectionObserver;

      try {
        const { drawn } = setup({ autoPlay: true });
        const request = jest.spyOn(window, 'requestAnimationFrame');
        advance(200);
        expect(request).not.toHaveBeenCalled();
        act(() => notify(true));
        advance(200);
        const moved = drawn();
        expect(moved).toBeGreaterThan(50);
        act(() => notify(false));
        request.mockClear();
        advance(5000);
        expect(request).not.toHaveBeenCalled();
        expect(drawn()).toBe(moved);
        act(() => notify(true));
        advance(17);
        expect(drawn() - moved).toBeLessThan(1);
      } finally {
        delete (window as Partial<typeof window>).IntersectionObserver;
      }
    });

    it('does not run when the theme respects reduced motion', () => {
      mockMedia(true);
      const reduced = setup({ autoPlay: true }, { respectReducedMotion: true });
      const start = reduced.drawn();
      advance(1000);
      expect(reduced.drawn()).toBe(start);
      expect(reduced.root).not.toHaveAttribute('data-autoplay');
      fireEvent.keyDown(reduced.slider, { key: 'End' });
      expect(reduced.value()).toBe(100);
      reduced.unmount();

      const animated = setup({ autoPlay: true });
      advance(1000);
      expect(animated.drawn()).not.toBe(50);
      expect(animated.root).toHaveAttribute('data-autoplay');
    });
  });

  describe('hover variant', () => {
    it('follows the pointer and still calls the consumer handler', () => {
      const onMouseMove = jest.fn();
      const { root, value } = setup({ variant: 'hover', onMouseMove });
      fireEvent.mouseMove(root, { clientX: 100, clientY: 0 });
      advance(17);
      expect(value()).toBe(25);
      expect(onMouseMove).toHaveBeenCalledTimes(1);
    });

    it('stays where the pointer left it, or returns with hoverResetOnLeave', () => {
      const plain = setup({ variant: 'hover', defaultPosition: 60 });
      fireEvent.mouseMove(plain.root, { clientX: 100, clientY: 0 });
      fireEvent.mouseLeave(plain.root);
      advance(500);
      expect(plain.drawn()).toBe(25);
      plain.unmount();

      const reset = setup({ variant: 'hover', defaultPosition: 60, hoverResetOnLeave: true });
      fireEvent.mouseMove(reset.root, { clientX: 100, clientY: 0 });
      advance(17);
      fireEvent.mouseLeave(reset.root);
      advance(120);
      expect(reset.drawn()).toBeGreaterThan(25);
      expect(reset.drawn()).toBeLessThan(60);
      advance(200);
      expect(reset.drawn()).toBe(60);
    });

    it('follows a pointer that comes back during the return', () => {
      const { root, drawn } = setup({ variant: 'hover', hoverResetOnLeave: true });
      fireEvent.mouseMove(root, { clientX: 400, clientY: 0 });
      advance(17);
      fireEvent.mouseLeave(root);
      advance(100);
      expect(drawn()).toBeLessThan(100);
      expect(drawn()).toBeGreaterThan(50);
      fireEvent.mouseMove(root, { clientX: 80, clientY: 0 });
      advance(17);
      expect(drawn()).toBe(20);
    });

    it('returns from a pointer that left within its first frame', () => {
      const { root, drawn } = setup({ variant: 'hover', hoverResetOnLeave: true });
      fireEvent.mouseMove(root, { clientX: 100, clientY: 0 });
      fireEvent.mouseLeave(root);
      advance(400);
      expect(drawn()).toBe(50);
    });
  });

  describe('handle', () => {
    it('replaces the whole handle and keeps it upright', () => {
      for (const angle of [0, 45, 90]) {
        const { button, root, unmount } = setup({
          angle,
          handleOnly: true,
          handle: <b data-testid="pill">Before | After</b>,
          sliderIcon: <i data-testid="icon" />,
        });
        expect(button).toHaveAttribute('data-custom');
        expect(button.querySelector('[data-testid="pill"]')).toBeInTheDocument();
        expect(button.querySelector('[data-testid="icon"], .mantine-ActionIcon-root')).toBeNull();
        expect(button.style.getPropertyValue('--compare-slider-button-rotation')).toBe(
          `${-(angle + 90)}deg`
        );
        fireEvent.mouseDown(button);
        expect(root).toHaveAttribute('data-dragging');
        unmount();
      }
    });

    it('follows withHandle', () => {
      const hidden = setup({ withHandle: false, handleOnly: true });
      expect(hidden.button).toBeNull();
      expect(hidden.root).toHaveAttribute('data-no-handle');
      expect(hidden.slider).toHaveAttribute('tabindex', '0');
      fireEvent.mouseDown(hidden.slider);
      expect(hidden.root).toHaveAttribute('data-dragging');
      hidden.unmount();

      const hover = setup({ withHandle: true, variant: 'hover' });
      expect(hover.button).toBeInTheDocument();
      hover.unmount();
      expect(setup({ withHandle: true, variant: 'fixed' }).button).toBeNull();
    });

    it('has the two looks', () => {
      const contrast = setup();
      expect(contrast.root).toHaveAttribute('data-slider-variant', 'contrast');
      expect(contrast.button.querySelector('.mantine-ActionIcon-root')).toBeNull();
      contrast.unmount();
      const solid = setup({ sliderVariant: 'solid' });
      expect(solid.button.querySelector('span.mantine-ActionIcon-root')).toBeInTheDocument();
      expect(solid.button.querySelector('button')).toBeNull();
    });

    it('keeps the icon readable on sliderColor', () => {
      const icon = (sliderColor: string) => {
        const { root, unmount } = setup({ sliderColor });
        const color = root.style.getPropertyValue('--compare-slider-button-color');
        unmount();
        return color;
      };
      expect(icon('cyan')).toBe('var(--mantine-color-black)');
      expect(icon('dark.9')).toBe('var(--mantine-color-white)');
    });

    it('stays inside the box at both ends', () => {
      const { button } = setup({ position: 0 });
      // The slider is rotated by 90°: its y axis points to the left of the box
      expect(button.style.getPropertyValue('--compare-slider-button-shift-y')).toBe('-21.00px');
    });
  });

  describe('labels', () => {
    const labels = { leftLabel: 'Before', rightLabel: 'After' };

    it('renders each label inside its section, on the corner its side has', () => {
      const { one } = setup({ ...labels, angle: 90 });
      expect(one('leftSection')).toContainElement(one('leftLabel'));
      expect(one('rightSection')).toContainElement(one('rightLabel'));
      expect(one('leftLabel').dataset).toMatchObject({ x: 'left', y: 'top' });
      expect(one('rightLabel').dataset).toMatchObject({ x: 'right', y: 'bottom' });
    });

    it('pins them above both sections with corners', () => {
      const { one, root } = setup({ ...labels, labelPlacement: 'corners' });
      expect(one('leftLabel').parentElement).toBe(root);
      expect(one('leftLabel')).not.toHaveAttribute('data-x');
    });
  });

  describe('bound marks', () => {
    it.each([0, 30])('shows them only during a drag at %i°', (angle) => {
      const { slider, root } = setup({
        angle,
        withBoundMarks: true,
        minDragBound: 20,
        maxDragBound: 80,
      });
      const marks = () => root.querySelectorAll('.mantine-Compare-boundMark');
      expect(marks()).toHaveLength(0);
      fireEvent.mouseDown(slider);
      expect(marks()).toHaveLength(2);
      fireEvent.mouseUp(document);
      expect(marks()).toHaveLength(0);
    });
  });

  describe('hidden sections', () => {
    it.each([0, 45])('is inert only when nothing of it shows at %i°', (angle) => {
      const { one, update } = setup({ angle, position: 0 });
      expect(one('leftSection')).toHaveAttribute('inert');
      expect(one('rightSection')).not.toHaveAttribute('inert');
      update({ position: 0.5 });
      expect(one('leftSection')).not.toHaveAttribute('inert');
      update({ position: 100 });
      expect(one('rightSection')).toHaveAttribute('inert');
    });

    it('stays reachable when disabled, and honours attributes', () => {
      const { one } = setup({ disabled: true, attributes: { rightSection: { inert: true } } });
      expect(one('leftSection')).not.toHaveAttribute('inert');
      expect(one('rightSection')).toHaveAttribute('inert');
    });
  });

  describe('keyboard', () => {
    it('leaves browser shortcuts, content keys and prevented events alone', () => {
      const onPositionChange = jest.fn();
      const { slider, root, update } = setup({ onPositionChange });
      fireEvent.keyDown(slider, { key: 'ArrowLeft', altKey: true });
      fireEvent.keyDown(root.querySelector('a')!, { key: 'ArrowLeft' });
      update({ onKeyDown: (event) => event.preventDefault() });
      fireEvent.keyDown(slider, { key: 'ArrowLeft' });
      expect(onPositionChange).not.toHaveBeenCalled();
    });

    it('follows the angle', () => {
      const { slider, value } = setup({ angle: 90 });
      fireEvent.keyDown(slider, { key: 'ArrowDown' });
      expect(value()).toBe(51);
    });
  });
});

describe('Compare markup', () => {
  beforeEach(() => mockMedia(false));

  tests.axe([
    <Compare {...base} key="drag" />,
    <Compare {...base} key="hover" variant="hover" />,
    <Compare {...base} key="fixed" variant="fixed" />,
    <Compare {...base} key="disabled" disabled />,
    <Compare {...base} key="solid" sliderVariant="solid" />,
    <Compare {...base} key="hidden" position={0} />,
  ]);

  tests.itSupportsSystemProps({
    component: Compare,
    props: base as CompareProps,
    displayName: 'Compare',
    stylesApiSelectors: ['root', 'leftSection', 'rightSection', 'slider', 'sliderLine'],
  } as never);

  it('names, describes and orients the slider', () => {
    const { container, getByRole } = renderWithMantine(
      <Compare
        {...base}
        id="compare"
        title="Title"
        tabIndex={-1}
        angle={90}
        position={40}
        aria-label="Photo"
        aria-describedby="hint"
        aria-valuetext="40 percent"
      />
    );
    const root = container.querySelector('#compare')!;
    const slider = getByRole('slider');
    expect(root).toHaveAttribute('title', 'Title');
    expect(root).not.toHaveAttribute('aria-label');
    expect(root).not.toHaveAttribute('tabindex');
    expect(slider).toHaveAttribute('aria-label', 'Photo');
    expect(slider).toHaveAttribute('aria-describedby', 'hint');
    expect(slider).toHaveAttribute('aria-valuetext', '40 percent');
    expect(slider).toHaveAttribute('aria-orientation', 'vertical');
    expect(slider).toHaveAttribute('tabindex', '-1');
  });

  it('defaults the name, the value text and the clamped value', () => {
    const { getByRole, rerender } = rtlRender(<Compare {...base} position={120} />, {
      wrapper: MantineProvider,
    });
    const slider = getByRole('slider');
    expect(slider).toHaveAttribute('aria-label', 'Compare slider');
    expect(slider).toHaveAttribute('aria-valuenow', '100');
    expect(slider).toHaveAttribute('aria-orientation', 'horizontal');
    rerender(<Compare {...base} position={40.26} keyboardStep={0.1} aria-labelledby="title" />);
    expect(slider).toHaveAttribute('aria-valuetext', '40.3%');
    expect(slider).toHaveAttribute('aria-labelledby', 'title');
    expect(slider).not.toHaveAttribute('aria-label');
  });

  it.each([
    [{ variant: 'drag' }, 1],
    [{ variant: 'hover' }, 1],
    [{ variant: 'fixed' }, 0],
    [{ disabled: true }, 0],
  ] as const)('has the right number of tab stops with %o', (props, count) => {
    const { container } = renderWithMantine(
      <Compare leftSection="Left" rightSection="Right" {...props} />
    );
    expect(container.querySelectorAll('[tabindex="0"], button')).toHaveLength(count);
  });

  it('applies attributes to the inner elements, never to the DOM as a prop', () => {
    const onMouseMove = jest.fn();
    const { container } = renderWithMantine(
      <Compare
        {...base}
        attributes={{
          root: { 'data-x': '1', onMouseMove },
          slider: { 'data-y': '2' },
          sliderButton: { 'data-z': '3' },
        }}
      />
    );
    expect(container.querySelector('.mantine-Compare-root[data-x="1"]')).toBeInTheDocument();
    expect(container.querySelector('[role="slider"][data-y="2"]')).toBeInTheDocument();
    expect(container.querySelector('.mantine-Compare-sliderButton[data-z="3"]')).not.toBeNull();
    expect(container.querySelector('[attributes]')).toBeNull();
    fireEvent.mouseMove(container.querySelector('.mantine-Compare-root')!);
    expect(onMouseMove).toHaveBeenCalledTimes(1);
  });

  it('states the theme focus ring', () => {
    const ring = (focusRing: 'auto' | 'always' | 'never') => {
      const { getByRole, unmount } = rtlRender(
        <MantineProvider theme={{ focusRing }}>
          <Compare {...base} />
        </MantineProvider>
      );
      const value = getByRole('slider').getAttribute('data-focus-ring');
      unmount();
      return value;
    };
    expect([ring('auto'), ring('always'), ring('never')]).toEqual(['auto', 'always', 'never']);
    expect(DEFAULT_THEME.focusRing).toBe('auto');
  });

  describe('server HTML', () => {
    let renderToString: typeof import('react-dom/server').renderToString;

    beforeAll(() => {
      // react-dom/server needs it at import, and jsdom has none
      window.MessageChannel ??= class {
        port1 = {};
        port2 = {};
      } as unknown as typeof MessageChannel;
      window.TextEncoder ??= require('util').TextEncoder;
      ({ renderToString } = require('react-dom/server'));
    });

    const html = (props: Partial<CompareProps>) =>
      renderToString(
        <MantineProvider>
          <Compare {...base} {...props} />
        </MantineProvider>
      );

    it.each([
      [0, 'inset(0 calc(100% - var(--compare-split-position)) 0 0)', 'left:30%;top:50%'],
      [90, 'inset(0 0 calc(100% - var(--compare-split-position)) 0)', 'left:50%;top:30%'],
      [180, 'inset(0 0 0 calc(100% - var(--compare-split-position)))', 'left:70%;top:50%'],
      [270, 'inset(calc(100% - var(--compare-split-position)) 0 0 0)', 'left:50%;top:70%'],
    ])('shows the split at %i°', (angle, clip, slider) => {
      const markup = html({ angle, defaultPosition: 30 });
      expect(markup).toContain('--compare-split-position:30%');
      expect(markup).toContain(clip);
      expect(markup).toContain(slider);
    });

    it('cuts a diagonal from the aspect ratio, as in a measured box', () => {
      const polygons = html({ angle: 45, defaultPosition: 30 }).match(/polygon\([^)]*\)/g)!;
      expect(polygons).toHaveLength(2);
      // 30% of (16 + 9) is 7.5 along both axes of a 16 × 9 box
      expect(polygons[0]).toContain('46.8750% 0.0000%');
      expect(polygons[0]).toContain('0.0000% 83.3333%');
    });

    it('leaves a diagonal uncut when the aspect ratio says nothing', () => {
      expect(html({ angle: 45, aspectRatio: 'auto' })).not.toContain('polygon');
      expect(html({ angle: 0, aspectRatio: 'auto' })).toContain('inset');
    });
  });
});
