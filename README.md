# Mantine Compare Component

<img alt="Mantine Compare" src="https://mantine-extensions.vercel.app/images/mantine-compare.jpeg" />

<div align="center">
  
  [![NPM version](https://img.shields.io/npm/v/%40gfazioli%2Fmantine-compare?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-compare)
  [![NPM Downloads](https://img.shields.io/npm/dm/%40gfazioli%2Fmantine-compare?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-compare)
  [![NPM Downloads](https://img.shields.io/npm/dy/%40gfazioli%2Fmantine-compare?style=for-the-badge&label=%20&color=f90)](https://www.npmjs.com/package/@gfazioli/mantine-compare)
  ![NPM License](https://img.shields.io/npm/l/%40gfazioli%2Fmantine-compare?style=for-the-badge)

---

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)

</div>

<div align="center">
  <p><img src="https://raw.githubusercontent.com/gfazioli/gfazioli/master/glancecard/mantine-compare.svg" width="880" alt="mantine-compare at a glance, refreshed daily: commits, releases, stars, issues and pull requests, a year of commit activity, the weekly rhythm, languages, latest commits and releases, contributors" /><br>
  <sub>Made with <a href="https://github.com/gfazioli/glancecard">glancecard</a> · refreshed daily</sub></p>
</div>

## Overview

This component is created on top of the [Mantine](https://mantine.dev/) library.
It requires **Mantine 9.x** and **React 19**.

[Mantine Compare](https://gfazioli.github.io/mantine-compare/) provides an interactive before/after viewer for any React nodes or images, with a slider you can drag, reveal on hover, or lock to a position.

## Video tutorial

[![Add a before/after slider to your page | Mantine Extensions Tutorial 11](https://i.ytimg.com/vi/ov2UNkMVvS8/maxresdefault.jpg)](https://www.youtube.com/watch?v=ov2UNkMVvS8)

**Add a before/after slider to your page** (2:09): install Compare, give it a left and a right section and name them with labels, turn the divider with angle, move it with changePositionOnPress and the arrow keys, keep it inside minDragBound and maxDragBound, replace its handle, let it sweep with autoPlay and autoPlayDwell, and compare two versions of a function with the hover variant. More in the [Mantine Extensions Tutorials](https://www.youtube.com/playlist?list=PLdYqZHmBU1Bk) playlist.

## Features

- 🎨 **Three interaction modes**: drag, hover (with an optional return on leave), and fixed
- 📐 **Any angle**: vertical (0°), horizontal (90°), or any diagonal cut
- 🖼️ **Any content**: images, code, video, or any React nodes
- 🏷️ **Labels**: a caption on each section, placed by the angle and wiped by the divider
- 🔘 **A divider that reads on any content**: `contrast` and `solid` looks, `sliderColor`, `sliderWidth`, your own `handle`, or none
- 👆 **Press anywhere**: `changePositionOnPress` moves the divider to the pointer and leaves links and buttons alone
- 🔒 **Drag boundaries**: `minDragBound` and `maxDragBound`, with marks during the drag
- 🎯 **Handle-only mode**: start a drag from the handle alone, with a 44px touch target
- 🎞️ **Transitions**: animated keyboard steps and controlled changes
- 🎬 **Auto-play**: speed, five easings and a rest at each end; it pauses for the pointer, the keyboard and off-screen
- 🎛️ **Controlled and uncontrolled**: `position` or `defaultPosition`
- ♿ **Accessible**: a named `slider` role, arrow keys that follow the divider, theme focus ring, reduced motion
- 📱 **Touch**: the divider drags, the rest of the picture scrolls the page
- ⚡ **Server rendering**: the first paint already shows the split
- 🎨 **Styles API**: every part, CSS variables included
- 📦 **TypeScript**: full types, also as `Compare.Props`

> [!note]
>
> → [Demo and Documentation](https://gfazioli.github.io/mantine-compare/) → [More Mantine Components](https://mantine-extensions.vercel.app/)

## Installation

```sh
npm install @gfazioli/mantine-compare
```
or 

```sh
yarn add @gfazioli/mantine-compare
```

After installation import package styles at the root of your application:

```tsx
import '@gfazioli/mantine-compare/styles.css';
```

## Usage

```tsx
import { Compare } from '@gfazioli/mantine-compare';
import { Image } from '@mantine/core';

function Demo() {
  return (
    <Compare
      angle={20}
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
  );
}
```

Upgrading from v1? Read the [Upgrade guide](https://gfazioli.github.io/mantine-compare/?t=migrations).

## Sponsor

<div align="center">

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)

</div>

Your support helps me:

- Keep the project actively maintained with timely bug fixes and security updates	
- Add new features, improve performance, and refine the developer experience	
- Expand test coverage and documentation for smoother adoption	
- Ensure long‑term sustainability without relying on ad hoc free time	
- Prioritize community requests and roadmap items that matter most

Open source thrives when those who benefit can give back—even a small monthly contribution makes a real difference. Sponsorships help cover maintenance time, infrastructure, and the countless invisible tasks that keep a project healthy.

Your help truly matters.

💚 [Become a sponsor](https://github.com/sponsors/gfazioli?o=esc) today and help me keep this project reliable, up‑to‑date, and growing for everyone.
