import { Compare } from '@gfazioli/mantine-compare';
import { Image, SimpleGrid } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { HEADPHONES } from './photos';

const code = `import { Compare } from '@gfazioli/mantine-compare';
import { Image, SimpleGrid } from '@mantine/core';

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, sm: 3 }}>
      {[0, 20, 90].map((angle) => (
        <Compare
          key={angle}
          variant="hover"
          hoverResetOnLeave
          angle={angle}
          aria-label={\`Two colors of the same product, \${angle} degrees\`}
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
      ))}
    </SimpleGrid>
  );
}`;

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, sm: 3 }}>
      {[0, 20, 90].map((angle) => (
        <Compare
          key={angle}
          variant="hover"
          hoverResetOnLeave
          angle={angle}
          aria-label={`Two colors of the same product, ${angle} degrees`}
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
      ))}
    </SimpleGrid>
  );
}

export const hoverReset: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
