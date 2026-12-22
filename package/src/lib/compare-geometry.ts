export type Point = { x: number; y: number };

const EPS = 1e-9;

export function clampNumber(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function normalizeAngle(angle: number | undefined) {
  const raw = typeof angle === 'number' && Number.isFinite(angle) ? angle : 0;
  return ((raw % 360) + 360) % 360;
}

function dot(n: Point, p: Point) {
  return n.x * p.x + n.y * p.y;
}

function getRectCorners(width: number, height: number): Point[] {
  return [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ];
}

function intersectSegmentWithLine(s: Point, e: Point, n: Point, p: number): Point | null {
  const ds = dot(n, s);
  const de = dot(n, e);
  const denom = de - ds;

  if (Math.abs(denom) < EPS) {
    return null;
  }

  const t = (p - ds) / denom;
  if (t < 0 || t > 1) {
    return null;
  }

  return { x: s.x + (e.x - s.x) * t, y: s.y + (e.y - s.y) * t };
}

function clipPolygonHalfPlane(points: Point[], n: Point, p: number, keepLessEqual: boolean) {
  const inside = (pt: Point) => {
    const v = dot(n, pt);
    return keepLessEqual ? v <= p + EPS : v >= p - EPS;
  };

  const output: Point[] = [];
  for (let i = 0; i < points.length; i += 1) {
    const current = points[i];
    const next = points[(i + 1) % points.length];
    const nextInside = inside(next);

    if (inside(current) !== nextInside) {
      const intersection = intersectSegmentWithLine(current, next, n, p);
      if (intersection) {
        output.push(intersection);
      }
    }
    if (nextInside) {
      output.push(next);
    }
  }

  return output;
}

function toClipPathPolygon(points: Point[], width: number, height: number) {
  if (width <= 0 || height <= 0 || points.length === 0) {
    return 'polygon(0 0, 0 0, 0 0)';
  }

  const formatted = points
    .map((pt) => {
      const x = clampNumber((pt.x / width) * 100, 0, 100);
      const y = clampNumber((pt.y / height) * 100, 0, 100);
      return `${x.toFixed(4)}% ${y.toFixed(4)}%`;
    })
    .join(', ');

  return `polygon(${formatted})`;
}

function getLineSegmentInRect(
  width: number,
  height: number,
  n: Point,
  p: number
): [Point, Point] | null {
  if (width <= 0 || height <= 0) {
    return null;
  }

  const corners = getRectCorners(width, height);
  const edges: Array<[Point, Point]> = [
    [corners[0], corners[1]],
    [corners[1], corners[2]],
    [corners[2], corners[3]],
    [corners[3], corners[0]],
  ];

  const intersections: Point[] = [];
  for (const [s, e] of edges) {
    const ds = dot(n, s) - p;
    const de = dot(n, e) - p;

    if (Math.abs(ds) < EPS && Math.abs(de) < EPS) {
      intersections.push(s, e);
      continue;
    }

    if (Math.abs(ds) < EPS) {
      intersections.push(s);
      continue;
    }

    if (Math.abs(de) < EPS) {
      intersections.push(e);
      continue;
    }

    if ((ds < 0 && de > 0) || (ds > 0 && de < 0)) {
      const intersection = intersectSegmentWithLine(s, e, n, p);
      if (intersection) {
        intersections.push(intersection);
      }
    }
  }

  const unique: Point[] = [];
  for (const pt of intersections) {
    const exists = unique.some((u) => Math.abs(u.x - pt.x) < 0.5 && Math.abs(u.y - pt.y) < 0.5);
    if (!exists) {
      unique.push(pt);
    }
  }

  if (unique.length < 2) {
    return null;
  }

  let bestA = unique[0];
  let bestB = unique[1];
  let bestDist = -1;

  for (let i = 0; i < unique.length; i += 1) {
    for (let j = i + 1; j < unique.length; j += 1) {
      const dx = unique[i].x - unique[j].x;
      const dy = unique[i].y - unique[j].y;
      const dist = dx * dx + dy * dy;
      if (dist > bestDist) {
        bestDist = dist;
        bestA = unique[i];
        bestB = unique[j];
      }
    }
  }

  return [bestA, bestB];
}

export function projectCornersRange(width: number, height: number, normal: Point) {
  const corners = getRectCorners(width, height);
  const projections = corners.map((c) => dot(normal, c));
  const min = Math.min(...projections);
  const max = Math.max(...projections);
  return { corners, min, max };
}

export function getNormalFromAngle(angle: number) {
  const rad = (angle * Math.PI) / 180;
  return { x: Math.cos(rad), y: Math.sin(rad) } satisfies Point;
}

export function projectPoint(normal: Point, point: Point) {
  return dot(normal, point);
}

/** Thickness of the draggable band along the divider, in px */
export const SLIDER_BAND_SIZE = 48;

/** The two ends of the allowed range, in order and inside 0–100 */
export function getBounds(min: number | undefined, max: number | undefined): [number, number] {
  const a = clampNumber(min ?? 0, 0, 100);
  const b = clampNumber(max ?? 100, 0, 100);
  return [Math.min(a, b), Math.max(a, b)];
}

/** Reads a CSS `aspect-ratio` made of one or two positive numbers, `null` for anything else */
export function parseAspectRatio(value: string | number | undefined): number | null {
  const match = /^\s*(\d*\.?\d+)\s*(?:\/\s*(\d*\.?\d+)\s*)?$/.exec(String(value ?? ''));
  if (!match) {
    return null;
  }

  const ratio = Number(match[1]) / Number(match[2] ?? 1);
  return Number.isFinite(ratio) && ratio > 0 ? ratio : null;
}

export interface DividerPlacement {
  /** Middle of the visible part of the divider */
  mid: Point;

  /** Length of the visible part of the divider, 0 where it only touches a corner */
  length: number;
}

/** The line of the divider at a position (0–100): the points whose projection on `normal` is `p` */
function getSplit(width: number, height: number, angle: number, position: number) {
  const normal = getNormalFromAngle(angle);
  const { corners, min, max } = projectCornersRange(width, height, normal);
  return { normal, corners, p: min + (position / 100) * (max - min) };
}

/** The position (0–100) whose divider goes through a point, `null` for a box with no size */
export function getPositionFromPoint(
  width: number,
  height: number,
  angle: number,
  point: Point
): number | null {
  const normal = getNormalFromAngle(angle);
  const { min, max } = projectCornersRange(width, height, normal);
  if (max - min < EPS) {
    return null;
  }

  const inside = { x: clampNumber(point.x, 0, width), y: clampNumber(point.y, 0, height) };
  return ((projectPoint(normal, inside) - min) / (max - min)) * 100;
}

/** Where the divider crosses the box at a position (0–100) */
export function getDividerPlacement(
  width: number,
  height: number,
  angle: number,
  position: number
): DividerPlacement {
  const { normal, corners, p } = getSplit(width, height, angle, position);
  const segment = getLineSegmentInRect(width, height, normal, p);

  if (!segment) {
    // The line only touches a corner: the one the position ends on
    const distance = (corner: Point) => Math.abs(projectPoint(normal, corner) - p);
    const mid = corners.reduce((best, corner) =>
      distance(corner) < distance(best) ? corner : best
    );
    return { mid, length: 0 };
  }

  const [a, b] = segment;
  return {
    mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    length: Math.hypot(b.x - a.x, b.y - a.y),
  };
}

/** The `clip-path` of both sections at a position (0–100) */
export function getClipPaths(width: number, height: number, angle: number, position: number) {
  const { normal, corners, p } = getSplit(width, height, angle, position);

  return {
    left: toClipPathPolygon(clipPolygonHalfPlane(corners, normal, p, true), width, height),
    right: toClipPathPolygon(clipPolygonHalfPlane(corners, normal, p, false), width, height),
  };
}

/**
 * How far the handle moves from the middle of the divider to stay whole inside the box.
 * The result is in the frame of the slider, which is rotated by `lineAngle`.
 */
export function getHandleShift(
  mid: Point,
  box: { width: number; height: number },
  handle: { width: number; height: number },
  lineAngle: number
): Point {
  // The handle plus its focus ring: 2px of outline, 2px of offset
  const rx = handle.width / 2 + 4;
  const ry = handle.height / 2 + 4;

  if (box.width < rx * 2 || box.height < ry * 2) {
    return { x: 0, y: 0 };
  }

  const dx = clampNumber(mid.x, rx, box.width - rx) - mid.x;
  const dy = clampNumber(mid.y, ry, box.height - ry) - mid.y;
  const rad = (-lineAngle * Math.PI) / 180;

  return {
    x: dx * Math.cos(rad) - dy * Math.sin(rad),
    y: dx * Math.sin(rad) + dy * Math.cos(rad),
  };
}

export type LabelPosition = { x: 'left' | 'right'; y: 'top' | 'bottom' };

/** The corner each label takes so that at position 50 it sits on its own section */
export function getLabelPositions(
  width: number,
  height: number,
  angle: number
): { left: LabelPosition; right: LabelPosition } {
  const normal = getNormalFromAngle(angle);

  if (Math.abs(normal.x) * width >= Math.abs(normal.y) * height) {
    const forward = normal.x > 0;
    return {
      left: { x: forward ? 'left' : 'right', y: 'top' },
      right: { x: forward ? 'right' : 'left', y: 'top' },
    };
  }

  const forward = normal.y > 0;
  return {
    left: { x: 'left', y: forward ? 'top' : 'bottom' },
    right: { x: 'right', y: forward ? 'bottom' : 'top' },
  };
}

/** Whether the divider travels mostly along the x axis */
export function isHorizontalTravel(angle: number) {
  const normal = getNormalFromAngle(angle);
  return Math.abs(normal.x) >= Math.abs(normal.y);
}

const TRAVEL_CURSORS = ['ew-resize', 'nwse-resize', 'ns-resize', 'nesw-resize'] as const;

/** Resize cursor closest to the direction of travel */
export function getTravelCursor(angle: number) {
  return TRAVEL_CURSORS[Math.round((angle % 180) / 45) % 4];
}

const ARROW_VECTORS: Record<string, Point> = {
  ArrowRight: { x: 1, y: 0 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowDown: { x: 0, y: 1 },
  ArrowUp: { x: 0, y: -1 },
};

/** `1` when the arrow key raises the position, `-1` when it lowers it, `0` for any other key */
export function getArrowDirection(key: string, angle: number): -1 | 0 | 1 {
  const vector = ARROW_VECTORS[key];
  if (!vector) {
    return 0;
  }

  const along = projectPoint(getNormalFromAngle(angle), vector);
  if (Math.abs(along) > 1e-6) {
    return along > 0 ? 1 : -1;
  }

  // The key is perpendicular to the travel
  return key === 'ArrowRight' || key === 'ArrowUp' ? 1 : -1;
}
