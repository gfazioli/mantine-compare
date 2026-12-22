import type { CompareFactory } from '@gfazioli/mantine-compare';
import type { StylesApiData } from '../components/styles-api.types';

export const CompareStylesApi: StylesApiData<CompareFactory> = {
  selectors: {
    root: 'Root element',
    leftSection: 'Left section wrapper',
    rightSection: 'Right section wrapper',
    slider: 'Draggable band along the divider, the focusable `role="slider"` element',
    sliderLine: 'Divider line inside the slider',
    sliderButton: 'Handle, or the wrapper of a custom `handle`',
    leftLabel: 'Label of the left section',
    rightLabel: 'Label of the right section',
    boundMark: 'Line shown at a drag boundary with `withBoundMarks`',
  },

  vars: {
    root: {
      '--compare-aspect-ratio': 'Aspect ratio of the container',
      '--compare-radius': 'Border radius of the container',
      '--compare-split-position': 'Position of the divider on screen, as a percentage (read-only)',
      '--compare-slider-color': 'Color of the divider, and of the handle in the contrast variant',
      '--compare-slider-width': 'Width of the divider line',
      '--compare-slider-outline-color':
        'Color of the hairline around the divider and the handle in the contrast variant',
      '--compare-slider-button-size': 'Width and height of the handle, `34px` by default',
      '--compare-slider-button-bg':
        'Background of the handle in the contrast variant, the color of the divider by default',
      '--compare-slider-button-color': 'Color of the handle icon in the contrast variant',
      '--compare-slider-button-shadow': 'Shadow of the handle in the contrast variant',
      '--compare-label-bg': 'Background of the labels',
      '--compare-label-color': 'Text color of the labels',
      '--compare-label-offset': 'Distance of the labels from the edges, `12px` by default',
      '--compare-disabled-opacity': 'Opacity of the whole component when disabled, `1` by default',
      '--compare-disabled-slider-opacity':
        'Opacity of the divider and the handle when disabled, `0.5` by default',
    },
  },

  modifiers: [
    { modifier: 'data-variant', selector: 'root', value: 'Value of the `variant` prop' },
    {
      modifier: 'data-slider-variant',
      selector: 'root',
      value: 'Value of the `sliderVariant` prop',
    },
    { modifier: 'data-dragging', selector: 'root', condition: 'A drag is in progress' },
    { modifier: 'data-disabled', selector: 'root', condition: '`disabled` prop is set' },
    { modifier: 'data-autoplay', selector: 'root', condition: 'Auto-play is on' },
    { modifier: 'data-handle-only', selector: 'root', condition: '`handleOnly` applies' },
    { modifier: 'data-no-handle', selector: 'root', condition: 'No handle is rendered' },
    { modifier: 'data-custom', selector: 'sliderButton', condition: '`handle` prop is set' },
  ],
};
