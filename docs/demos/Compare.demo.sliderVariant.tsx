import { Compare } from '@gfazioli/mantine-compare';
import { Image, SimpleGrid } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { MOUNTAIN } from './photos';

const code = `import { Compare } from '@gfazioli/mantine-compare';
import { Image, SimpleGrid } from '@mantine/core';

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }}>
      <Compare
        sliderVariant="contrast"
        aria-label="Contrast divider"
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
      <Compare
        sliderVariant="solid"
        aria-label="Solid divider"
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
    </SimpleGrid>
  );
}`;

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }}>
      <Compare
        sliderVariant="contrast"
        aria-label="Contrast divider"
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
      <Compare
        sliderVariant="solid"
        aria-label="Solid divider"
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
    </SimpleGrid>
  );
}

export const sliderVariant: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
