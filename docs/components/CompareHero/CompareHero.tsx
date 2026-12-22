import { Compare } from '@gfazioli/mantine-compare';
import { Image, Paper } from '@mantine/core';
import { MOUNTAIN } from '../../demos/photos';

/** The component at the top of the page, with the cut core's CompareSlider cannot make */
export function CompareHero() {
  return (
    <Paper shadow="md" radius="lg" w={440} maw="45vw">
      <Compare
        angle={20}
        defaultPosition={55}
        aspectRatio="4/3"
        radius="lg"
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
    </Paper>
  );
}
