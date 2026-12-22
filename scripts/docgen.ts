import { generateDeclarations } from 'mantine-docgen-script';
import fs from 'node:fs';
import path from 'node:path';

const getComponentPath = (componentPath: string) =>
  path.join(process.cwd(), 'package/src', componentPath);

const outputPath = path.join(process.cwd(), 'docs');

/**
 * mantine-docgen-script always excludes `variant`, so the Props tab would miss the prop that picks
 * the interaction. Put it back in the shape the tool writes.
 */
function injectVariant() {
  const docgenPath = path.join(outputPath, 'docgen.json');
  const docgen = JSON.parse(fs.readFileSync(docgenPath, 'utf-8'));

  if (!docgen.Compare?.props) {
    throw new Error('docgen.json is missing "Compare.props"');
  }

  docgen.Compare.props.variant = {
    defaultValue: "'drag'",
    description:
      'Interaction: <code>drag</code> the divider, let it follow the pointer on <code>hover</code>, or keep it <code>fixed</code>',
    name: 'variant',
    required: false,
    type: { name: 'CompareVariant', raw: 'CompareVariant | undefined' },
  };
  docgen.Compare.props = Object.fromEntries(
    Object.entries(docgen.Compare.props).sort(([a], [b]) => a.localeCompare(b))
  );

  fs.writeFileSync(docgenPath, JSON.stringify(docgen, null, 2));
}

// No top-level await: tsx runs this file as CJS
generateDeclarations({
  componentsPaths: [getComponentPath('Compare.tsx')],
  tsConfigPath: path.join(process.cwd(), 'tsconfig.json'),
  outputPath,
})
  .then(injectVariant)
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error('docgen failed:', error);
    process.exit(1);
  });
