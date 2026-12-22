# CLAUDE.md

## Project
`@gfazioli/mantine-compare` — A Mantine 9 React component for side-by-side content comparison with a draggable, hoverable, or fixed split divider. Requires React 19 and TypeScript 6.

## Commands
| Command | Purpose |
|---------|---------|
| `yarn build` | Build the npm package via Rollup |
| `yarn dev` | Start the Next.js docs dev server (port 9281) |
| `yarn test` | Full test suite (syncpack + oxfmt + typecheck + lint + jest) |
| `yarn jest` | Run only Jest unit tests |
| `yarn docgen` | Generate component API docs (docgen.json) |
| `yarn docs:build` | Build the Next.js docs site for production |
| `yarn docs:deploy` | Build and deploy docs to GitHub Pages |
| `yarn lint` | Run oxlint + Stylelint |
| `yarn format:write` | Format all files with oxfmt |
| `yarn storybook` | Start Storybook dev server |
| `yarn clean` | Remove build artifacts |
| `yarn release:patch` | Bump patch version and deploy docs |
| `diny yolo` | AI-assisted commit (stage all, generate message, commit + push); it needs a TTY, so from Claude Code commit with `git commit` + `git push` |

> **Important**: After changing the public API (props, types, exports), always run `yarn clean && yarn build` before `yarn test`, because `yarn docgen` needs the fresh build output.

## Architecture

### Workspace Layout
Yarn workspaces monorepo with two workspaces: `package/` (npm package) and `docs/` (Next.js 16 documentation site).

### Package Source (`package/src/`)
```
Compare.tsx                    # Component: props, handlers, markup
Compare.module.css             # States use :where(), so consumer classes win
CompareChevrons.tsx            # Default icon of the contrast variant
Compare.story.tsx, CompareProps.story.tsx
Compare.test.tsx               # Markup and basics
Compare.interaction.test.tsx   # Drag, press, transition, auto-play, keyboard, server HTML
index.ts                       # Public exports
lib/
  compare-geometry.ts          # Pure geometry: clip, divider, handle shift, labels, cursor, arrows
  use-animated-position.ts     # The position on screen, tweened toward the real one
  use-auto-play.ts             # The auto-play loop
  use-pointer-drag.ts          # Mouse or one finger, on the document, one update per frame
```

### Build Pipeline
Rollup bundles to dual ESM (`dist/esm/`) and CJS (`dist/cjs/`) with `'use client'` banner. CSS modules hashed with `hash-css-selector` (prefix `me`). TypeScript declarations via `rollup-plugin-dts`. CSS split into `styles.css` and `styles.layer.css`.

## Component Details

- **Two positions.** `position` is the real value (`onPositionChange`, `aria-valuenow`); `displayed` is what is drawn. They differ only during a tween (`transition`, a press, `hoverResetOnLeave`). `animateNext(ms)` announces that the next change animates.
- **Geometry.** The slider is always rotated by `angle + 90`. Right angles clip with `inset()` and `--compare-split-position`; other angles clip with a `polygon()` from the measured box, or from `aspectRatio` before it is measured (server HTML).
- **One press handler.** `handlePressStart` on the root serves the band, the handle and the content, so a consumer's `preventDefault` cancels them all. Content that is interactive or inside `data-no-compare-drag` never starts a drag.
- **Consumer handlers** run before the component's own, from `attributes.root` and from the props.
- **`aria-label`, `aria-labelledby`, `aria-describedby`, `aria-valuetext` and `tabIndex`** go to the `role="slider"` element, never to the root.
- **Auto-play** reads its pauses from refs on every frame; its effect restarts only when an auto-play prop changes. The range is clamped to 1–99.
- **Focus.** The ring is drawn on `sliderButton`, or on the root when `data-no-handle` is set, from `data-focus-ring`.
- **A new CSS variable** goes in `CompareCssVariables`, in `varsResolver` (as `undefined` when the stylesheet has the default) and in `docs/styles-api/`.

### Ref handling
`ref` is extracted from props and merged with `containerRef` (for event handling) and `sizeRef` (from `useElementSize`) via `useMergedRef`.

## Docs
`docs/public/mountain.jpg` and `headphones.jpg` (Unsplash) are the only photos: one scene in two treatments. Demos read them from `docs/demos/photos.ts`, their code shows the deployed URL.

## Testing
Jest with `jsdom` environment, `esbuild-jest` transform, CSS mocked via `identity-obj-proxy`. Tests use `@mantine-tests/core` render helper.

## Ecosystem
This repo is part of the Mantine Extensions ecosystem, derived from the `mantine-base-component` template. See the workspace (the parent directory) for:
- Development checklist and cross-cutting patterns (compound components, responsive CSS, GitHub sync): the workspace's `.claude/rules/component-development.md`, which loads with this repo's files
- Update packages workflow: the workspace's `fleet-maintenance` skill
- Release process: the workspace's `/release` command
