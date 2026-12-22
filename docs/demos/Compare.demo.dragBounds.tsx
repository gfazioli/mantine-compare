import { Compare } from '@gfazioli/mantine-compare';
import { Image, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { HEADPHONES } from './photos';

const code = `import { Compare } from '@gfazioli/mantine-compare';
import { Image, Text } from '@mantine/core';

function Demo() {
  return (
    <>
      <Compare
        minDragBound={15}
        maxDragBound={85}
        withBoundMarks
        leftLabel="Lemon"
        rightLabel="Ocean"
        aria-label="Two colors of the same product"
        leftSection={
          <Image
            src="https://gfazioli.github.io/mantine-compare/headphones.jpg"
            alt="Headphones on a yellow background"
            h="100%"
          />
        }
        rightSection={
          <Image
            src="https://gfazioli.github.io/mantine-compare/headphones.jpg"
            alt="Headphones on a blue background"
            h="100%"
            style={{ filter: 'hue-rotate(165deg)' }}
          />
        }
      />
      <Text size="sm" c="dimmed" ta="center" mt="xs">
        Each side always keeps 15%
      </Text>
    </>
  );
}`;

function Demo() {
  return (
    <>
      <Compare
        minDragBound={15}
        maxDragBound={85}
        withBoundMarks
        leftLabel="Lemon"
        rightLabel="Ocean"
        aria-label="Two colors of the same product"
        leftSection={<Image src={HEADPHONES} alt="Headphones on a yellow background" h="100%" />}
        rightSection={
          <Image
            src={HEADPHONES}
            alt="Headphones on a blue background"
            h="100%"
            style={{ filter: 'hue-rotate(165deg)' }}
          />
        }
      />
      <Text size="sm" c="dimmed" ta="center" mt="xs">
        Each side always keeps 15%
      </Text>
    </>
  );
}

export const dragBounds: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 540,
  defaultExpanded: false,
};
