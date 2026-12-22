import { Compare } from '@gfazioli/mantine-compare';
import { Button, Group, Image } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';
import { MOUNTAIN } from './photos';

const code = `import { useState } from 'react';
import { Compare } from '@gfazioli/mantine-compare';
import { Button, Group, Image } from '@mantine/core';

function Demo() {
  const [position, setPosition] = useState(50);

  return (
    <>
      <Group mb="sm" justify="center">
        {[10, 50, 90].map((value) => (
          <Button key={value} size="xs" variant="default" onClick={() => setPosition(value)}>
            {value}%
          </Button>
        ))}
      </Group>
      <Compare
        transition={300}
        angle={20}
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
    </>
  );
}`;

function Demo() {
  const [position, setPosition] = useState(50);

  return (
    <>
      <Group mb="sm" justify="center">
        {[10, 50, 90].map((value) => (
          <Button key={value} size="xs" variant="default" onClick={() => setPosition(value)}>
            {value}%
          </Button>
        ))}
      </Group>
      <Compare
        transition={300}
        angle={20}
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
    </>
  );
}

export const transition: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 540,
  defaultExpanded: false,
};
