import { Compare } from '@gfazioli/mantine-compare';
import { CodeHighlight } from '@mantine/code-highlight';
import { MantineDemo } from '@mantinex/demo';
import classes from './Compare.module.css';

const code = `import { Compare } from '@gfazioli/mantine-compare';
import { CodeHighlight } from '@mantine/code-highlight';
import { after, before } from './snippets';
import classes from './Compare.module.css';

function Demo() {
  return (
    <Compare
      variant="hover"
      angle={90}
      aspectRatio="auto"
      h={340}
      classNames={classes}
      leftLabel="Before"
      rightLabel="After"
      aria-label="The function before and after the refactoring"
      leftSection={<CodeHighlight code={before} language="tsx" h="100%" withCopyButton={false} />}
      rightSection={<CodeHighlight code={after} language="tsx" h="100%" withCopyButton={false} />}
    />
  );
}`;

const cssCode = `.root {
  background-color: var(--mantine-color-gray-0);

  @mixin dark {
    background-color: var(--mantine-color-dark-8);
  }
}

.sliderLine {
  background-color: var(--mantine-color-dark-1);

  @mixin dark {
    background-color: var(--mantine-color-dark-6);
  }

  height: 16px;
  filter: blur(8px);
}

/* Both labels on the right, away from the start of the lines */
.leftLabel {
  left: auto;
  right: var(--compare-label-offset);
}`;

const before = `type Item = { id: string; price: number };

export function getTotal(items: Item[], code?: string) {
  let sum = 0;
  for (const item of items) {
    sum += item.price;
  }

  if (code === 'SAVE10') {
    sum = sum * 0.9;
  }

  return Math.round(sum * 100) / 100;
}
`;

const after = `type Item = { id: string; price: number };

export function getTotal(items: Item[], code?: string) {
  const sum = items.reduce((total, item) => {
    return total + item.price;
  }, 0);


  const rate = DISCOUNTS[code ?? ''] ?? 1;
  const total = sum * rate;


  return Math.round(total * 100) / 100;
}
`;

const snippets = `export const before = \`${before}\`;

export const after = \`${after}\`;`;

function Demo() {
  return (
    <Compare
      variant="hover"
      angle={90}
      aspectRatio="auto"
      h={340}
      classNames={classes}
      leftLabel="Before"
      rightLabel="After"
      aria-label="The function before and after the refactoring"
      leftSection={<CodeHighlight code={before} language="tsx" h="100%" withCopyButton={false} />}
      rightSection={<CodeHighlight code={after} language="tsx" h="100%" withCopyButton={false} />}
    />
  );
}

export const codeSyntax: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'Compare.module.css', code: cssCode, language: 'scss' },
    { fileName: 'snippets.ts', code: snippets, language: 'tsx' },
  ],
  defaultExpanded: false,
};
