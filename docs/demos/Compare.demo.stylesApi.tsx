import { Compare, type CompareProps } from '@gfazioli/mantine-compare';
import { Image } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { CompareStylesApi } from '../styles-api/Compare.styles-api';
import { MOUNTAIN } from './photos';

const code = `import { Compare } from '@gfazioli/mantine-compare';
import { Image } from '@mantine/core';

function Demo() {
  return (
    <Compare{{props}}
      leftLabel="Original"
      rightLabel="Graded"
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
      leftLabel="Original"
      rightLabel="Graded"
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

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: CompareStylesApi,
  component: Demo,
  code,
  centered: true,
  maxWidth: 340,
};
