import { Compare } from '@gfazioli/mantine-compare';
import { Image, Switch } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';
import { MOUNTAIN } from './photos';

const code = `import { useState } from 'react';
import { Compare } from '@gfazioli/mantine-compare';
import { Image, Switch } from '@mantine/core';

function Demo() {
  const [autoPlay, setAutoPlay] = useState(true);

  return (
    <>
      <Compare
        autoPlay={autoPlay}
        autoPlaySpeed={55}
        autoPlayEasing="ease-in-out"
        autoPlayDwell={700}
        minDragBound={8}
        maxDragBound={92}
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
      <Switch
        mt="md"
        label="Auto-play"
        checked={autoPlay}
        onChange={(event) => setAutoPlay(event.currentTarget.checked)}
      />
    </>
  );
}`;

function Demo() {
  const [autoPlay, setAutoPlay] = useState(true);

  return (
    <>
      <Compare
        autoPlay={autoPlay}
        autoPlaySpeed={55}
        autoPlayEasing="ease-in-out"
        autoPlayDwell={700}
        minDragBound={8}
        maxDragBound={92}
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
      <Switch
        mt="md"
        label="Auto-play"
        checked={autoPlay}
        onChange={(event) => setAutoPlay(event.currentTarget.checked)}
      />
    </>
  );
}

export const autoPlay: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 540,
  defaultExpanded: false,
};
