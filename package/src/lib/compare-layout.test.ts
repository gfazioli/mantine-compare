import { getCompareLayout } from './compare-layout';

const layout = (width: number, height: number, angle: number, position: number) =>
  getCompareLayout({
    width,
    height,
    handleWidth: 0,
    handleHeight: 0,
    aspectRatio: '16/9',
    angle,
    position,
  });

const percent = (value: unknown) => parseFloat(String(value));

describe('compare-layout', () => {
  it.each([0, 10, 45, 90, 120, 225, 300])(
    'draws at %s° before the measure what it draws after it',
    (angle) => {
      for (const position of [1, 10, 50, 90, 99]) {
        const before = layout(0, 0, angle, position);
        const after = layout(1600, 900, angle, position);
        expect(before.clipPaths).toEqual(after.clipPaths);
        expect(before.labels).toEqual(after.labels);
        expect(percent(before.sliderStyle.left)).toBeCloseTo(percent(after.sliderStyle.left), 3);
        expect(percent(before.sliderStyle.top)).toBeCloseTo(percent(after.sliderStyle.top), 3);
      }
    }
  );

  it('keeps the divider on the split near a corner', () => {
    const { sliderStyle } = layout(0, 0, 45, 10);
    expect(sliderStyle).toMatchObject({ left: '7.8125%', top: '13.8889%' });
  });
});
