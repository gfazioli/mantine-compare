import { Compare, type CompareProps } from '@gfazioli/mantine-compare';
import { Image } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { MOUNTAIN } from './photos';

const code = `import { Compare } from '@gfazioli/mantine-compare';
import { Image } from '@mantine/core';

function Demo() {
  return (
    <Compare{{props}}
      leftSection={
        <Image
          src="https://gfazioli.github.io/mantine-compare/mountain.jpg"
          alt="Mountains above the clouds, original colors"
          h="100%"
        />
      }
      rightSection={
        <Image
          src="https://gfazioli.github.io/mantine-compare/mountain.jpg"
          alt="Mountains above the clouds, black and white"
          h="100%"
          style={{ filter: 'grayscale(1) contrast(1.08)' }}
        />
      }
    />
  );
}`;

function Demo(props: Partial<CompareProps>) {
  return (
    <Compare
      aria-label="Original and graded photo"
      {...props}
      leftSection={
        <Image src={MOUNTAIN} alt="Mountains above the clouds, original colors" h="100%" />
      }
      rightSection={
        <Image
          src={MOUNTAIN}
          alt="Mountains above the clouds, black and white"
          h="100%"
          style={{ filter: 'grayscale(1) contrast(1.08)' }}
        />
      }
    />
  );
}

export const configurator: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code,
  centered: true,
  maxWidth: 540,
  controls: [
    {
      type: 'segmented',
      prop: 'variant',
      initialValue: 'drag',
      libraryValue: 'drag',
      data: [
        { value: 'drag', label: 'Drag' },
        { value: 'hover', label: 'Hover' },
        { value: 'fixed', label: 'Fixed' },
      ],
    },
    {
      type: 'segmented',
      prop: 'sliderVariant',
      initialValue: 'contrast',
      libraryValue: 'contrast',
      data: [
        { value: 'contrast', label: 'Contrast' },
        { value: 'solid', label: 'Solid' },
      ],
    },
    {
      type: 'number',
      prop: 'angle',
      initialValue: 20,
      libraryValue: 0,
      min: 0,
      max: 360,
      step: 1,
    },
    {
      type: 'number',
      prop: 'defaultPosition',
      initialValue: 50,
      libraryValue: 50,
      min: 0,
      max: 100,
      step: 1,
    },
    { type: 'size', prop: 'radius', initialValue: 'md', libraryValue: 'md' },
    { type: 'string', prop: 'leftLabel', initialValue: 'Original', libraryValue: '' },
    { type: 'string', prop: 'rightLabel', initialValue: 'Graded', libraryValue: '' },
    { type: 'boolean', prop: 'autoPlay', initialValue: false, libraryValue: false },
  ],
};
