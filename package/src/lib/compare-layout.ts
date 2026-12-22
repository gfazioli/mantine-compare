import type { CSSProperties } from 'react';
import {
  getClipPaths,
  getDividerPlacement,
  getHandleShift,
  getLabelPositions,
  parseAspectRatio,
  SLIDER_BAND_SIZE,
  type DividerPlacement,
} from './compare-geometry';

/** Height given to a box that is not measured yet, in the order of a real one: the geometry has tolerances in px */
const VIRTUAL_HEIGHT = 1000;

/** Size of the default handle, used until the real one is measured */
const DEFAULT_HANDLE_SIZE = 34;

export function toPercent(value: number) {
  return `${Number(value.toFixed(4))}%`;
}

/** `clip-path` of both sections at a right angle, driven by a CSS variable: it needs no measure */
function getInsetClipPaths(angle: number) {
  const before = 'var(--compare-split-position)';
  const after = `calc(100% - ${before})`;
  switch (angle) {
    case 0:
      return { left: `inset(0 ${after} 0 0)`, right: `inset(0 0 0 ${before})` };
    case 90:
      return { left: `inset(0 0 ${after} 0)`, right: `inset(${before} 0 0 0)` };
    case 180:
      return { left: `inset(0 0 0 ${after})`, right: `inset(0 ${before} 0 0)` };
    default:
      return { left: `inset(${after} 0 0 0)`, right: `inset(0 0 ${before} 0)` };
  }
}

interface CompareLayoutInput {
  /** Measured size of the root, 0 until it is known */
  width: number;
  height: number;

  /** Measured size of the handle, 0 until it is known */
  handleWidth: number;
  handleHeight: number;

  aspectRatio: string | number | undefined;

  /** Normalized to 0–359 */
  angle: number;

  /** Position on screen, 0–100 */
  position: number;
}

/** The styles that depend on the size of the box, its angle and the position */
export function getCompareLayout({
  width,
  height,
  handleWidth,
  handleHeight,
  aspectRatio,
  angle,
  position,
}: CompareLayoutInput) {
  const isMeasured = width > 0 && height > 0;
  const ratio = parseAspectRatio(aspectRatio);
  const isRightAngle = angle % 90 === 0;
  // The slider lies along the x axis before its rotation
  const lineAngle = angle + 90;

  // Until the box is measured (the server HTML included) its aspect ratio gives the same split
  const box = isMeasured
    ? { width, height }
    : { width: (ratio ?? 1) * VIRTUAL_HEIGHT, height: VIRTUAL_HEIGHT };
  const isShapeKnown = isMeasured || ratio !== null;

  const toLineStyle = ({ mid, length }: DividerPlacement, minLength: number): CSSProperties => {
    const transform = `translate(-50%, -50%) rotate(${lineAngle}deg)`;
    if (!isShapeKnown && !isRightAngle) {
      return { left: '50%', top: '50%', width: '100%', transform };
    }

    let lineWidth = `${Math.max(length, minLength)}px`;
    if (!isShapeKnown) {
      // The height of the box is unknown: the root cuts what is too long
      lineWidth = '200vmax';
    } else if (!isMeasured) {
      lineWidth = `max(${minLength}px, ${toPercent((length / box.width) * 100)})`;
    }

    return {
      left: toPercent((mid.x / box.width) * 100),
      top: toPercent((mid.y / box.height) * 100),
      width: lineWidth,
      transform,
    };
  };

  let clipPaths: { left?: string; right?: string } = {};
  if (isRightAngle) {
    clipPaths = getInsetClipPaths(angle);
  } else if (isShapeKnown) {
    clipPaths = getClipPaths(box.width, box.height, angle, position);
  }

  const placement = getDividerPlacement(box.width, box.height, angle, position);
  const handleSize = {
    width: handleWidth || DEFAULT_HANDLE_SIZE,
    height: handleHeight || DEFAULT_HANDLE_SIZE,
  };

  return {
    lineAngle,
    clipPaths,
    labels: getLabelPositions(box.width, box.height, angle),
    handleShift: isMeasured
      ? getHandleShift(placement.mid, box, handleSize, lineAngle)
      : { x: 0, y: 0 },
    // Where the line only touches a corner, enough of the band stays to grab it
    sliderStyle: {
      ...toLineStyle(placement, SLIDER_BAND_SIZE),
      height: `${SLIDER_BAND_SIZE}px`,
    },
    getBoundMarkStyle: (bound: number) =>
      toLineStyle(getDividerPlacement(box.width, box.height, angle, bound), 0),
  };
}
