import { Compare } from '@gfazioli/mantine-compare';
import { Image, SimpleGrid, ThemeIcon } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { IconArrowsHorizontal } from '@tabler/icons-react';
import { MOUNTAIN } from './photos';
import classes from './Compare.dividers.module.css';

const code = `import { Compare } from '@gfazioli/mantine-compare';
import { Image, SimpleGrid, ThemeIcon } from '@mantine/core';
import { IconArrowsHorizontal } from '@tabler/icons-react';
import classes from './Demo.module.css';

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, sm: 3 }}>
      <Compare
        classNames={{ sliderLine: classes.blurred }}
        withHandle={false}
        aria-label="Blurred divider"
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
        classNames={{ sliderLine: classes.dashed }}
        aria-label="Dashed divider"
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
        classNames={{ sliderLine: classes.primary }}
        handle={
          <ThemeIcon radius="xl" size="lg">
            <IconArrowsHorizontal size={18} />
          </ThemeIcon>
        }
        aria-label="Thick divider in the primary color"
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

const cssCode = `.blurred {
  height: 16px;
  background-color: var(--mantine-color-white);
  box-shadow: none;
  filter: blur(8px);
}

.dashed {
  height: 3px;
  background-color: transparent;
  background-image: repeating-linear-gradient(
    90deg,
    var(--mantine-color-white) 0 10px,
    transparent 10px 18px
  );
  box-shadow: none;
  filter: drop-shadow(0 0 1px rgb(0 0 0 / 0.6));
}

.primary {
  height: 8px;
  background-color: var(--mantine-primary-color-filled);
  box-shadow: none;
}`;

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, sm: 3 }}>
      <Compare
        classNames={{ sliderLine: classes.blurred }}
        withHandle={false}
        aria-label="Blurred divider"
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
        classNames={{ sliderLine: classes.dashed }}
        aria-label="Dashed divider"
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
        classNames={{ sliderLine: classes.primary }}
        handle={
          <ThemeIcon radius="xl" size="lg">
            <IconArrowsHorizontal size={18} />
          </ThemeIcon>
        }
        aria-label="Thick divider in the primary color"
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

export const dividers: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'Demo.module.css', code: cssCode, language: 'scss' },
  ],
  defaultExpanded: false,
};
