import {
  ActionIcon,
  Box,
  createVarsResolver,
  factory,
  getContrastColor,
  getRadius,
  getThemeColor,
  Text,
  useMantineTheme,
  useProps,
  useStyles,
  type BoxProps,
  type ElementProps,
  type Factory,
  type MantineColor,
  type MantineRadius,
  type StylesApiProps,
} from '@mantine/core';
import {
  useElementSize,
  useIsomorphicEffect,
  useMergedRef,
  useReducedMotion,
  useUncontrolled,
} from '@mantine/hooks';
import { IconArrowsLeftRight } from '@tabler/icons-react';
import React, { useImperativeHandle, useMemo, useRef } from 'react';
import { CompareChevrons } from './CompareChevrons';
import {
  clampNumber,
  getArrowDirection,
  getBounds,
  getPositionFromPoint,
  getTravelCursor,
  isHorizontalTravel,
  normalizeAngle,
} from './lib/compare-geometry';
import { getCompareLayout, toPercent } from './lib/compare-layout';
import { useAnimatedPosition } from './lib/use-animated-position';
import { useAutoPlay, type CompareAutoPlayEasing } from './lib/use-auto-play';
import { usePointerDrag } from './lib/use-pointer-drag';
import classes from './Compare.module.css';

/** Available compare variants */
export type CompareVariant = 'fixed' | 'drag' | 'hover';

/** Available looks of the divider and its handle */
export type CompareSliderVariant = 'solid' | 'contrast';

/** Where the labels are placed */
export type CompareLabelPlacement = 'corners' | 'section';

export type CompareStylesNames =
  | 'root'
  | 'leftSection'
  | 'rightSection'
  | 'slider'
  | 'sliderLine'
  | 'sliderButton'
  | 'leftLabel'
  | 'rightLabel'
  | 'boundMark';

export type CompareCssVariables = {
  root:
    | '--compare-aspect-ratio'
    | '--compare-radius'
    | '--compare-slider-color'
    | '--compare-slider-width'
    | '--compare-split-position'
    | '--compare-slider-outline-color'
    | '--compare-slider-button-size'
    | '--compare-slider-button-bg'
    | '--compare-slider-button-color'
    | '--compare-slider-button-shadow'
    | '--compare-label-bg'
    | '--compare-label-color'
    | '--compare-label-offset'
    | '--compare-disabled-opacity'
    | '--compare-disabled-slider-opacity';
};

export interface CompareProps
  extends BoxProps, StylesApiProps<CompareFactory>, ElementProps<'div'> {
  /** Compare component variant @default 'drag' */
  variant?: CompareVariant;

  /** Content to display on the left side */
  leftSection: React.ReactNode;

  /** Content to display on the right side */
  rightSection: React.ReactNode;

  /** Aspect ratio of the container @default '16/9' */
  aspectRatio?: string;

  /** Border radius @default 'md' */
  radius?: MantineRadius | (string & {}) | number;

  /**
   * Angle of the divider in degrees (0-360).
   * `angle={0}` = vertical divider (left/right compare).
   * `angle={90}` = horizontal divider (top/bottom compare).
   * @default 0
   */
  angle?: number;

  /** Controlled slider position (0-100) */
  position?: number;

  /** Initial position of the slider (0-100), used in uncontrolled mode @default 50 */
  defaultPosition?: number;

  /** Callback when the slider position changes */
  onPositionChange?: (position: number) => void;

  /**
   * Animates the changes made with the keyboard or from outside: `true` for 150ms, a number for
   * a duration in ms. Changes under 5 points, drags, `variant="hover"` and `autoPlay` stay instant.
   * @default false
   */
  transition?: boolean | number;

  /**
   * A press on the content moves the divider there and starts a drag. Ignored on interactive
   * elements, inside `data-no-compare-drag`, with `handleOnly` and outside `variant="drag"`.
   * @default false
   */
  changePositionOnPress?: boolean;

  /** With `variant="hover"`, the divider goes back to `defaultPosition` when the pointer leaves @default false */
  hoverResetOnLeave?: boolean;

  /** Shows the handle. By default the `drag` variant has one, `hover` does not; `fixed` never shows it */
  withHandle?: boolean;

  /** Replaces the whole handle, and stays upright at every angle. `sliderIcon` is then ignored */
  handle?: React.ReactNode;

  /** Look of the divider and its handle: `contrast` reads on any content, `solid` is a plain dark line @default 'contrast' */
  sliderVariant?: CompareSliderVariant;

  /** Icon for the slider button */
  sliderIcon?: React.ReactNode;

  /** Minimum drag boundary in percentage (0-100) @default 0 */
  minDragBound?: number;

  /** Maximum drag boundary in percentage (0-100) @default 100 */
  maxDragBound?: number;

  /** Marks the drag boundaries with a thin line during a drag @default false */
  withBoundMarks?: boolean;

  /**
   * `section` puts each label on its own section, whatever the angle, and lets the divider wipe it.
   * `corners` pins both labels to the top corners, above the divider.
   * @default 'section'
   */
  labelPlacement?: CompareLabelPlacement;

  /** Label displayed on the left section */
  leftLabel?: React.ReactNode;

  /** Label displayed on the right section */
  rightLabel?: React.ReactNode;

  /** Disables all interactions @default false */
  disabled?: boolean;

  /** Keyboard step size in percentage (1-50) @default 1 */
  keyboardStep?: number;

  /** Keyboard step size with Shift key @default 10 */
  keyboardShiftStep?: number;

  /** Slider divider color, and handle color with `sliderVariant="contrast"` */
  sliderColor?: MantineColor;

  /** Slider divider width in px @default 2 */
  sliderWidth?: number;

  /** Auto-play: continuously slides back and forth @default false */
  autoPlay?: boolean;

  /** Auto-play speed (1-100), higher = faster @default 50 */
  autoPlaySpeed?: number;

  /** Auto-play easing function @default 'linear' */
  autoPlayEasing?: CompareAutoPlayEasing;

  /** Auto-play rest at each end, in ms @default 0 */
  autoPlayDwell?: number;

  /** Only allow drag from the handle button, not the entire slider line. Ignored without a handle @default false */
  handleOnly?: boolean;
}

export type CompareFactory = Factory<{
  props: CompareProps;
  ref: HTMLDivElement;
  stylesNames: CompareStylesNames;
  variant: CompareVariant;
  vars: CompareCssVariables;
}>;

const defaultProps: Partial<CompareProps> = {
  variant: 'drag',
  aspectRatio: '16/9',
  defaultPosition: 50,
  angle: 0,
  radius: 'md',
  minDragBound: 0,
  maxDragBound: 100,
  keyboardStep: 1,
  keyboardShiftStep: 10,
  sliderWidth: 2,
  sliderVariant: 'contrast',
  labelPlacement: 'section',
  autoPlaySpeed: 50,
};

/** Duration of `transition={true}`, the same as core's CompareSlider */
const TRANSITION_DURATION = 150;
const PRESS_DURATION = 120;
const HOVER_RESET_DURATION = 250;

const INTERACTIVE_SELECTOR = [
  'input',
  'textarea',
  'select',
  'button',
  'a[href]',
  'label',
  'summary',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
  '[role="option"]',
  '[role="menuitem"]',
  '[role="listbox"]',
  '[role="menu"]',
  '[role="slider"]',
  '[data-no-compare-drag]',
].join(',');

const varsResolver = createVarsResolver<CompareFactory>(
  (theme, { aspectRatio, radius, sliderColor, sliderWidth, sliderVariant }) => ({
    root: {
      '--compare-aspect-ratio': aspectRatio || '16/9',
      '--compare-radius': radius === undefined ? undefined : getRadius(radius),
      '--compare-slider-color': sliderColor ? getThemeColor(sliderColor, theme) : undefined,
      '--compare-slider-width': sliderWidth !== undefined ? `${sliderWidth}px` : undefined,
      '--compare-slider-button-color':
        sliderColor && sliderVariant === 'contrast'
          ? getContrastColor({ color: sliderColor, theme, autoContrast: true })
          : undefined,

      // Set at render, or by the consumer through `vars`: the defaults are in the stylesheet
      '--compare-split-position': undefined,
      '--compare-slider-outline-color': undefined,
      '--compare-slider-button-size': undefined,
      '--compare-slider-button-bg': undefined,
      '--compare-slider-button-shadow': undefined,
      '--compare-label-bg': undefined,
      '--compare-label-color': undefined,
      '--compare-label-offset': undefined,
      '--compare-disabled-opacity': undefined,
      '--compare-disabled-slider-opacity': undefined,
    },
  })
);

/** Rounds a position to the decimals of the keyboard step */
function roundPosition(position: number, keyboardStep: number | undefined) {
  const decimals = String(keyboardStep ?? 1).split('.')[1]?.length ?? 0;
  return Number(clampNumber(position, 0, 100).toFixed(Math.min(decimals, 4)));
}

function isFocusVisible(element: Element) {
  try {
    return element.matches(':focus-visible');
  } catch {
    return true;
  }
}

/** Calls the handlers in order: those of the consumer come first */
function chain<E>(...handlers: Array<((event: E) => void) | undefined>) {
  return (event: E) => handlers.forEach((handler) => handler?.(event));
}

export const Compare = factory<CompareFactory>((_props) => {
  const { ref, ...restProps } = _props as typeof _props & { ref?: React.Ref<HTMLDivElement> };
  const props = useProps('Compare', defaultProps, restProps);

  const {
    variant,
    leftSection,
    rightSection,
    aspectRatio,
    angle,
    radius,
    position: positionProp,
    defaultPosition,
    onPositionChange,
    transition,
    changePositionOnPress,
    hoverResetOnLeave,
    withHandle,
    handle,
    sliderVariant,
    sliderIcon,
    minDragBound,
    maxDragBound,
    withBoundMarks,
    labelPlacement,
    leftLabel,
    rightLabel,
    disabled,
    keyboardStep,
    keyboardShiftStep,
    sliderColor,
    sliderWidth,
    autoPlay,
    autoPlaySpeed,
    autoPlayEasing,
    autoPlayDwell,
    handleOnly,
    classNames,
    style,
    styles,
    unstyled,
    vars,
    className,
    attributes,
    tabIndex,
    onMouseMove,
    onPointerEnter,
    onPointerLeave,
    onMouseLeave,
    onMouseDown,
    onTouchStart,
    onKeyDown,
    onFocus,
    onBlur,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    'aria-valuetext': ariaValuetext,
    ...others
  } = props;

  const theme = useMantineTheme();
  const reduceMotion = useReducedMotion() && theme.respectReducedMotion;

  const normalizedAngle = normalizeAngle(angle);
  const [minBound, maxBound] = getBounds(minDragBound, maxDragBound);
  const isInteractive = variant !== 'fixed' && !disabled;
  const isHover = variant === 'hover';
  const isAutoPlaying = !!autoPlay && !reduceMotion;
  const hasHandle = variant !== 'fixed' && (withHandle ?? variant === 'drag');
  const isHandleOnly = !!handleOnly && hasHandle;
  const isPressable =
    !!changePositionOnPress && variant === 'drag' && isInteractive && !isHandleOnly;
  const isCustomHandle = handle !== undefined && handle !== null;

  const getStyles = useStyles<CompareFactory>({
    name: 'Compare',
    props,
    classes,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  /** Where the divider rests: at the start, and after a hover that resets */
  const restPosition = defaultPosition ?? 50;

  const [position, setPosition] = useUncontrolled({
    value: positionProp,
    defaultValue: restPosition,
    finalValue: 50,
    onChange: onPositionChange,
  });

  // Sync position when defaultPosition changes in uncontrolled mode
  const prevDefaultPosition = useRef(defaultPosition);
  useIsomorphicEffect(() => {
    if (positionProp === undefined && defaultPosition !== prevDefaultPosition.current) {
      prevDefaultPosition.current = defaultPosition;
      setPosition(restPosition);
    }
  }, [defaultPosition, restPosition, positionProp, setPosition]);

  const containerRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  const { ref: sizeRef, width, height } = useElementSize<HTMLDivElement>();
  const {
    ref: buttonSizeRef,
    width: buttonWidth,
    height: buttonHeight,
  } = useElementSize<HTMLDivElement>();

  // The ref of the consumer is on its own: an inline one would start the measure again every time
  const rootRef = useMergedRef(containerRef, sizeRef);
  useImperativeHandle(ref, () => containerRef.current as HTMLDivElement, []);
  const mergedButtonRef = useMergedRef(buttonRef, buttonSizeRef);

  const isHoveredRef = useRef(false);
  const isFocusedRef = useRef(false);

  const resetHover = () => {
    animateNext(HOVER_RESET_DURATION, restPosition);
    setPosition(restPosition);
  };

  const updatePosition = (clientX: number, clientY: number, duration: number | null = null) => {
    if (!containerRef.current || !isInteractive) {
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const value = getPositionFromPoint(rect.width, rect.height, normalizedAngle, {
      x: clientX - rect.left,
      y: clientY - rect.top,
    });
    if (value === null) {
      return;
    }

    const next = clampNumber(value, minBound, maxBound);
    // Only a press lasts more than an instant here, and the drag that comes with it catches up
    animateNext(duration, next, true);
    setPosition(next);
  };

  const drag = usePointerDrag({
    onMove: updatePosition,
    onEnd: () => {
      holdAutoPlay();
      if (isHover && hoverResetOnLeave && !isHoveredRef.current && isInteractive) {
        resetHover();
      }
    },
  });

  const {
    displayed,
    animateNext,
    stop: stopAnimation,
  } = useAnimatedPosition(position, {
    duration: transition === true ? TRANSITION_DURATION : Number(transition || 0),
    instant: drag.dragging || isHover || (isAutoPlaying && !disabled),
    disabled: reduceMotion,
  });

  const { end: endDrag } = drag;
  useIsomorphicEffect(() => {
    if (!isInteractive) {
      endDrag();
    }
  }, [isInteractive, endDrag]);

  const { hold: holdAutoPlay } = useAutoPlay({
    active: isAutoPlaying && !disabled,
    position,
    setPosition,
    min: minBound,
    max: maxBound,
    speed: autoPlaySpeed ?? 50,
    easing: autoPlayEasing ?? 'linear',
    dwell: autoPlayDwell ?? 0,
    rootRef: containerRef,
    isPaused: () => isHoveredRef.current || isFocusedRef.current || drag.draggingRef.current,
  });

  const drawnPosition = clampNumber(displayed, 0, 100);

  const layout = getCompareLayout({
    width,
    height,
    handleWidth: buttonWidth,
    handleHeight: buttonHeight,
    aspectRatio,
    angle: normalizedAngle,
    position: drawnPosition,
  });

  const rootProps = getStyles('root', {
    style: { '--compare-split-position': toPercent(drawnPosition) } as React.CSSProperties,
  }) as ReturnType<typeof getStyles> & React.HTMLAttributes<HTMLDivElement>;

  const travelAxis = isHorizontalTravel(normalizedAngle) ? 'x' : 'y';

  const startDrag = (event: React.MouseEvent | React.TouchEvent) => {
    stopAnimation();
    drag.start(event.nativeEvent);
  };

  /** One handler for the band, the handle and the content, so a consumer can cancel them all */
  const handlePressStart = (
    event: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>,
    point: { clientX: number; clientY: number }
  ) => {
    const target = event.target as Element;
    const root = containerRef.current;

    // React events also bubble from the portals rendered by the content
    if (
      event.defaultPrevented ||
      !isInteractive ||
      drag.draggingRef.current ||
      !root?.contains(target)
    ) {
      return;
    }

    if (sliderRef.current?.contains(target)) {
      if (!isHandleOnly || buttonRef.current?.contains(target)) {
        startDrag(event);
      }
      return;
    }

    const interactive = target.closest(INTERACTIVE_SELECTOR);
    if (!isPressable || (interactive && interactive !== root && root.contains(interactive))) {
      return;
    }

    const press = ({ clientX, clientY }: { clientX: number; clientY: number }) => {
      updatePosition(clientX, clientY, PRESS_DURATION);
      sliderRef.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    };

    if ('touches' in event) {
      drag.startTouchPress(event.nativeEvent, travelAxis, press);
      return;
    }
    // No native drag of an image, and the focus goes to the slider
    event.preventDefault();
    drag.start(event.nativeEvent);
    press(point);
  };

  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.button === 0) {
      handlePressStart(event, event);
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches?.[0] ?? event.touches[0];
    if (touch) {
      handlePressStart(event, touch);
    }
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    // A drag has its own listener on the document
    if (isHover && isInteractive && !drag.draggingRef.current) {
      drag.schedule(event);
    }
  };

  const handleMouseLeave = () => {
    if (!isHover || !isInteractive || drag.draggingRef.current) {
      return;
    }
    if (!hoverResetOnLeave) {
      drag.flush();
      return;
    }
    drag.discard();
    if (position !== restPosition) {
      resetHover();
    }
  };

  // A finger is not a hover, and the mouse events it triggers do not tell it from a mouse
  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    isHoveredRef.current = event.pointerType !== 'touch';
  };

  const handlePointerLeave = () => {
    isHoveredRef.current = false;
  };

  const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    // A slider focused with the mouse keeps the focus after the drag: that is not a pause
    isFocusedRef.current = isFocusVisible(event.target);
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      !isInteractive ||
      event.target !== sliderRef.current ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return;
    }

    let next: number;
    const direction = getArrowDirection(event.key, normalizedAngle);
    if (direction !== 0) {
      const step = event.shiftKey ? (keyboardShiftStep ?? 10) : (keyboardStep ?? 1);
      next = clampNumber(position + direction * step, minBound, maxBound);
    } else if (event.key === 'Home') {
      next = minBound;
    } else if (event.key === 'End') {
      next = maxBound;
    } else {
      return;
    }

    event.preventDefault();
    // Also when the focus came from the mouse: from now on it is the keyboard's
    isFocusedRef.current = true;
    holdAutoPlay();
    animateNext(null, next);
    setPosition(next);
  };

  const renderLabel = (side: 'left' | 'right') => {
    const label = side === 'left' ? leftLabel : rightLabel;
    if (!label) {
      return null;
    }

    const corner = labelPlacement === 'section' ? layout.labels[side] : undefined;
    return (
      <Text
        {...getStyles(side === 'left' ? 'leftLabel' : 'rightLabel')}
        component="span"
        data-x={corner?.x}
        data-y={corner?.y}
      >
        {label}
      </Text>
    );
  };

  const renderSection = (side: 'left' | 'right') => {
    const sectionProps = getStyles(side === 'left' ? 'leftSection' : 'rightSection', {
      style: { clipPath: layout.clipPaths[side] },
    }) as ReturnType<typeof getStyles> & { inert?: boolean };
    const isHidden = side === 'left' ? drawnPosition <= 0 : drawnPosition >= 100;

    return (
      <Box {...sectionProps} inert={isHidden || sectionProps.inert || undefined}>
        {side === 'left' ? leftSection : rightSection}
        {labelPlacement === 'section' && renderLabel(side)}
      </Box>
    );
  };

  // Kept between renders: a new position never changes it
  const handleContent = useMemo(() => {
    if (isCustomHandle) {
      return handle;
    }

    const isContrast = sliderVariant === 'contrast';
    // Undoes the quarter turn between the line and its travel
    const icon = (
      <Box style={{ display: 'flex', transform: 'rotate(-90deg)' }}>
        {sliderIcon ??
          (isContrast ? (
            <CompareChevrons data-compare-default-icon />
          ) : (
            <IconArrowsLeftRight size={16} data-compare-default-icon />
          ))}
      </Box>
    );

    return isContrast ? (
      icon
    ) : (
      <ActionIcon
        component="span"
        variant="filled"
        color="dark.9"
        radius="xl"
        size="lg"
        style={{ '--ai-size': 'var(--compare-slider-button-size)' }}
      >
        {icon}
      </ActionIcon>
    );
  }, [handle, isCustomHandle, sliderVariant, sliderIcon]);

  const roundedPosition = roundPosition(position, keyboardStep);

  return (
    <Box
      ref={rootRef}
      data-angle={normalizedAngle}
      data-variant={variant}
      data-slider-variant={sliderVariant}
      data-label-placement={labelPlacement}
      data-disabled={disabled || undefined}
      data-autoplay={isAutoPlaying || undefined}
      data-dragging={drag.dragging || undefined}
      data-handle-only={isHandleOnly || undefined}
      data-no-handle={!hasHandle || undefined}
      data-press-axis={isPressable ? travelAxis : undefined}
      {...rootProps}
      {...others}
      onPointerEnter={chain(rootProps.onPointerEnter, onPointerEnter, handlePointerEnter)}
      onPointerLeave={chain(rootProps.onPointerLeave, onPointerLeave, handlePointerLeave)}
      onMouseMove={chain(rootProps.onMouseMove, onMouseMove, handleMouseMove)}
      onMouseLeave={chain(rootProps.onMouseLeave, onMouseLeave, handleMouseLeave)}
      onMouseDown={chain(rootProps.onMouseDown, onMouseDown, handleMouseDown)}
      onTouchStart={chain(rootProps.onTouchStart, onTouchStart, handleTouchStart)}
      onKeyDown={chain(rootProps.onKeyDown, onKeyDown, handleKeyDown)}
      onFocus={chain(rootProps.onFocus, onFocus, handleFocus)}
      onBlur={chain(rootProps.onBlur, onBlur, handleBlur)}
    >
      {renderSection('left')}
      {renderSection('right')}

      {labelPlacement !== 'section' && renderLabel('left')}
      {labelPlacement !== 'section' && renderLabel('right')}

      {withBoundMarks &&
        drag.dragging &&
        [minBound, maxBound]
          .filter((bound) => bound > 0 && bound < 100)
          .map((bound, index) => (
            <Box
              key={index}
              {...getStyles('boundMark', { style: layout.getBoundMarkStyle(bound) })}
              aria-hidden
            />
          ))}

      <Box
        {...getStyles('slider', {
          style: {
            ...layout.sliderStyle,
            '--compare-slider-cursor': getTravelCursor(normalizedAngle),
          } as React.CSSProperties,
        })}
        ref={sliderRef}
        role="slider"
        tabIndex={isInteractive ? (tabIndex ?? 0) : undefined}
        aria-valuenow={roundedPosition}
        aria-valuemin={minBound}
        aria-valuemax={maxBound}
        aria-valuetext={ariaValuetext ?? `${roundedPosition}%`}
        aria-orientation={travelAxis === 'x' ? 'horizontal' : 'vertical'}
        aria-label={ariaLabel ?? (ariaLabelledby ? undefined : 'Compare slider')}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        aria-disabled={disabled || undefined}
        data-focus-ring={theme.focusRing}
      >
        <Box {...getStyles('sliderLine')} />
        {hasHandle && (
          <Box
            {...getStyles('sliderButton', {
              style: {
                '--compare-slider-button-shift-x': `${layout.handleShift.x.toFixed(2)}px`,
                '--compare-slider-button-shift-y': `${layout.handleShift.y.toFixed(2)}px`,
                '--compare-slider-button-rotation': isCustomHandle
                  ? `${-layout.lineAngle}deg`
                  : undefined,
              } as React.CSSProperties,
            })}
            ref={mergedButtonRef}
            data-custom={isCustomHandle || undefined}
            aria-hidden
          >
            {handleContent}
          </Box>
        )}
      </Box>
    </Box>
  );
});

Compare.classes = classes;
Compare.displayName = 'Compare';

export namespace Compare {
  export type Props = CompareProps;
  export type StylesNames = CompareStylesNames;
  export type CssVariables = CompareCssVariables;
  export type Factory = CompareFactory;
  export type Variant = CompareVariant;
  export type SliderVariant = CompareSliderVariant;
  export type LabelPlacement = CompareLabelPlacement;
}
