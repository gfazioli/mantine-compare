import {
  getArrowDirection,
  getBounds,
  getClipPaths,
  getDividerPlacement,
  getHandleShift,
  getLabelPositions,
  getNormalFromAngle,
  getPositionFromPoint,
  getTravelCursor,
  parseAspectRatio,
  projectCornersRange,
  projectPoint,
} from './compare-geometry';

describe('compare-geometry', () => {
  it.each([0, 30, 90, 137, 180, 270])('reads back at %s° the position it drew', (angle) => {
    for (const position of [0, 12.5, 50, 99, 100]) {
      const { mid } = getDividerPlacement(400, 200, angle, position);
      expect(getPositionFromPoint(400, 200, angle, mid)).toBeCloseTo(position, 6);
    }
  });

  it('has no position for a box with no size, and stays inside the box', () => {
    expect(getPositionFromPoint(0, 0, 0, { x: 10, y: 10 })).toBeNull();
    expect(getPositionFromPoint(400, 200, 0, { x: -80, y: 900 })).toBe(0);
    expect(getPositionFromPoint(400, 200, 0, { x: 900, y: -80 })).toBe(100);
  });

  it('orders and clamps the bounds', () => {
    expect(getBounds(undefined, undefined)).toEqual([0, 100]);
    expect(getBounds(80, 20)).toEqual([20, 80]);
    expect(getBounds(-10, 140)).toEqual([0, 100]);
  });

  it('parses aspect ratios', () => {
    expect(parseAspectRatio('16/9')).toBeCloseTo(16 / 9);
    expect(parseAspectRatio(' 4 / 3 ')).toBeCloseTo(4 / 3);
    expect(parseAspectRatio('1.5')).toBe(1.5);
    for (const value of ['auto', 'auto 16/9', '16/0', '0', '', 'var(--ratio)', undefined]) {
      expect(parseAspectRatio(value)).toBeNull();
    }
  });

  it('puts the divider on the corner it touches at both ends of a diagonal', () => {
    expect(getDividerPlacement(160, 90, 30, 0)).toEqual({ mid: { x: 0, y: 0 }, length: 0 });
    expect(getDividerPlacement(160, 90, 30, 100)).toEqual({ mid: { x: 160, y: 90 }, length: 0 });
    expect(getDividerPlacement(160, 90, 0, 0)).toEqual({ mid: { x: 0, y: 45 }, length: 90 });
  });

  it('clips the two sections on the two sides of the divider', () => {
    expect(getClipPaths(100, 100, 0, 30).left).toContain('30.0000% 0.0000%');
    expect(getClipPaths(100, 100, 45, 0).left).not.toContain('100.0000%');
  });

  it.each([0, 30, 45, 90, 135, 180, 210, 270, 330])(
    'keeps the whole handle and its ring inside the box at %i°',
    (angle) => {
      const box = { width: 540, height: 304 };
      const lineAngle = angle + 90;
      for (const position of [0, 2, 50, 98, 100]) {
        const { mid } = getDividerPlacement(box.width, box.height, angle, position);
        const shift = getHandleShift(mid, box, { width: 34, height: 34 }, lineAngle);
        const rad = (lineAngle * Math.PI) / 180;
        const x = mid.x + shift.x * Math.cos(rad) - shift.y * Math.sin(rad);
        const y = mid.y + shift.x * Math.sin(rad) + shift.y * Math.cos(rad);
        expect(x).toBeGreaterThanOrEqual(21 - 1e-6);
        expect(x).toBeLessThanOrEqual(box.width - 21 + 1e-6);
        expect(y).toBeGreaterThanOrEqual(21 - 1e-6);
        expect(y).toBeLessThanOrEqual(box.height - 21 + 1e-6);
      }

      const { mid } = getDividerPlacement(box.width, box.height, angle, 50);
      const centered = getHandleShift(mid, box, { width: 34, height: 34 }, lineAngle);
      expect(Math.hypot(centered.x, centered.y)).toBeCloseTo(0);
    }
  );

  it('leaves the handle alone in a box smaller than the handle', () => {
    const shift = getHandleShift(
      { x: 0, y: 20 },
      { width: 40, height: 40 },
      { width: 34, height: 34 },
      90
    );
    expect(shift).toEqual({ x: 0, y: 0 });
  });

  it.each([
    ['16:9', 160, 90],
    ['1:1', 100, 100],
    ['9:16', 90, 160],
  ])('puts each label on its own section at every angle in a %s box', (_name, width, height) => {
    for (let angle = 0; angle < 360; angle += 1) {
      const normal = getNormalFromAngle(angle);
      const { min, max } = projectCornersRange(width, height, normal);
      const middle = (min + max) / 2;
      const labels = getLabelPositions(width, height, angle);
      const project = ({ x, y }: { x: string; y: string }) =>
        projectPoint(normal, { x: x === 'left' ? 0 : width, y: y === 'top' ? 0 : height });

      expect(project(labels.left)).toBeLessThanOrEqual(middle + 1e-9);
      expect(project(labels.right)).toBeGreaterThanOrEqual(middle - 1e-9);
    }
  });

  it('places the labels as documented at 16:9', () => {
    const at = (angle: number) => {
      const { left, right } = getLabelPositions(160, 90, angle);
      return [`${left.y} ${left.x}`, `${right.y} ${right.x}`];
    };
    expect(at(0)).toEqual(['top left', 'top right']);
    expect(at(30)).toEqual(['top left', 'top right']);
    expect(at(90)).toEqual(['top left', 'bottom right']);
    expect(at(180)).toEqual(['top right', 'top left']);
    expect(at(270)).toEqual(['bottom left', 'top right']);
  });

  it('picks the cursor closest to the direction of travel', () => {
    const cursors = [0, 30, 45, 90, 135, 170, 180, 225, 270, 359].map(getTravelCursor);
    expect(cursors).toEqual([
      'ew-resize',
      'nwse-resize',
      'nwse-resize',
      'ns-resize',
      'nesw-resize',
      'ew-resize',
      'ew-resize',
      'nwse-resize',
      'ns-resize',
      'ew-resize',
    ]);
  });

  it.each([
    [0, { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }],
    [45, { ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1 }],
    [90, { ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1 }],
    [180, { ArrowRight: -1, ArrowUp: 1, ArrowLeft: 1, ArrowDown: -1 }],
    [270, { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }],
  ])('maps the arrow keys at %i°', (angle, expected) => {
    for (const [key, direction] of Object.entries(expected)) {
      expect(getArrowDirection(key, angle)).toBe(direction);
    }
    expect(getArrowDirection('Enter', angle)).toBe(0);
  });
});
