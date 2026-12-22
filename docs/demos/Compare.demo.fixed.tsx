import { Compare } from '@gfazioli/mantine-compare';
import { Image } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { MOUNTAIN } from './photos';

const code = `import { Compare } from '@gfazioli/mantine-compare';
import { Image } from '@mantine/core';

function Demo() {
  return (
    <Compare
      variant="fixed"
      angle={20}
      defaultPosition={60}
      leftLabel="Original"
      rightLabel="Graded"
      aria-label="Original and graded photo"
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

function Demo() {
  return (
    <Compare
      variant="fixed"
      angle={20}
      defaultPosition={60}
      leftLabel="Original"
      rightLabel="Graded"
      aria-label="Original and graded photo"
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

export const fixed: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 540,
  defaultExpanded: false,
};
