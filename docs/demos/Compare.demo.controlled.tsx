import { Compare } from '@gfazioli/mantine-compare';
import { Image, Slider } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';
import { MOUNTAIN } from './photos';

const code = `import { useState } from 'react';
import { Compare } from '@gfazioli/mantine-compare';
import { Image, Slider } from '@mantine/core';

function Demo() {
  const [position, setPosition] = useState(50);

  return (
    <>
      <Compare
        position={position}
        onPositionChange={setPosition}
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
      <Slider
        mt="md"
        value={position}
        onChange={setPosition}
        label={(value) => \`\${Math.round(value)}%\`}
        thumbLabel="Position"
      />
    </>
  );
}`;

function Demo() {
  const [position, setPosition] = useState(50);

  return (
    <>
      <Compare
        position={position}
        onPositionChange={setPosition}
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
      <Slider
        mt="md"
        value={position}
        onChange={setPosition}
        label={(value) => `${Math.round(value)}%`}
        thumbLabel="Position"
      />
    </>
  );
}

export const controlled: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 540,
  defaultExpanded: false,
};
