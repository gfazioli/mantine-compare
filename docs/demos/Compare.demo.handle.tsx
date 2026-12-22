import { Compare } from '@gfazioli/mantine-compare';
import { Box, Image } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { MOUNTAIN } from './photos';

const code = `import { Compare } from '@gfazioli/mantine-compare';
import { Box, Image } from '@mantine/core';

function Demo() {
  return (
    <Compare
      angle={20}
      aria-label="Original and graded photo"
      handle={
        <Box
          h={28}
          px="sm"
          bg="white"
          c="black"
          fz="xs"
          fw={600}
          lh="28px"
          bdrs="xl"
          style={{ boxShadow: 'var(--compare-slider-button-shadow)', whiteSpace: 'nowrap' }}
        >
          Before | After
        </Box>
      }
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
      angle={20}
      aria-label="Original and graded photo"
      handle={
        <Box
          h={28}
          px="sm"
          bg="white"
          c="black"
          fz="xs"
          fw={600}
          lh="28px"
          bdrs="xl"
          style={{ boxShadow: 'var(--compare-slider-button-shadow)', whiteSpace: 'nowrap' }}
        >
          Before | After
        </Box>
      }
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

export const handle: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 540,
  defaultExpanded: false,
};
