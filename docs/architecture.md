# Architecture and implementation

This document describes the main parts of `rotata.js`, how they fit together, and the trade-offs behind the current implementation.

## Overview

The project is divided into three parts:

1. **Viewer core** — handles image loading, frame selection, canvas rendering, pointer interaction, motion, and layout.
2. **React integration** — connects the core viewer to React through a component or a hook.
3. **Demo application** — provides a product-page context for exercising the viewer and its responsive behavior.

The core is not tied to React. The React package is an integration layer around it, while the demo consumes the project as an application would.

## Viewer core

The core package lives in `packages/rotata`.

The viewer lifecycle is coordinated by `src/rotata.ts`. Supporting logic is separated into modules under `src/lib/`, including:

| Concern | Responsibility                                            |
| ------- | --------------------------------------------------------- |
| Angles  | Convert interaction position into a frame selection       |
| Motion  | Track pointer movement and calculate fling/decay behavior |
| Frames  | Select and manage frames from the image sequence          |
| Loading | Coordinate image loading and concurrent work              |
| Layout  | Size and position the canvas and viewer elements          |

Keeping these concerns separate makes the interaction and rendering calculations easier to test without requiring every test to exercise the full DOM integration.

### Rendering and interaction

The viewer displays a sequence of product images on a canvas. Pointer movement changes the selected frame, allowing the user to rotate the product. When the pointer is released, the motion logic can continue the interaction with a decaying fling.

The layout uses resize observation to respond to container changes. A relayout should preserve the current frame selection rather than resetting the product to its initial angle.

### Image loading

The demo uses a generated WebP image sequence. Loading is progressive, with additional frames prefetched as needed. Where supported, `createImageBitmap` is used as part of image preparation.

The current demo deploys 72 WebP frames, approximately 4 MB in total. The original JPEG masters remain in `demo/frames/masters/` and are not served as the production frame sequence.

## React integration

The React package lives in `packages/react`.

It exposes:

- `<Rotata />`, a component that provides the viewer and its surrounding chrome.
- `useRotata`, a headless hook for applications that want to supply their own markup.

The integration accounts for the viewer's imperative lifecycle. Mount identity matters when the underlying viewer instance must be recreated, and `instanceRef` provides access to the instance for operations such as `relayout()`.

When using the hook without the component, import `@rotata/react/chrome.css` if the shared viewer chrome styles are needed.

The React tests are located alongside the React package source.

## Demo application

The Vite application in `demo/` exercises the viewer in a product-page setting. It includes an introductory prelude, an immersive viewer, product information, and responsive presentation modes.

The demo also supports an embed mode through the `?embed=1` query parameter. This allows the viewer to be presented without the full product-page experience.

The demo is an integration example, not a dependency of the viewer core.

## Testing

Tests are split according to the behavior being verified:

- Unit tests cover the smaller logic modules, including angles, motion, frame selection, loading, and layout.
- Integration tests exercise `createRotata` and the interaction between the core modules and DOM.
- React tests cover the component and hook integration.

DOM-heavy tests use helpers exposed through `rotata/testing`.

The project uses Vitest. The `npm run ci:full` command runs the local quality checks and builds, and is intended to match the main checks in `.github/workflows/ci.yml`.

There is currently no Playwright or Cypress production-browser test in CI, and visual regression testing across the full image sequence is not part of the automated suite.

## Package outputs

The core package provides ESM, CommonJS, and TypeScript declaration outputs, along with a browser IIFE entry point (`Rotata.create`).

The React package provides the component and hook integration. The packages are currently versioned together.

Check the package export maps and generated declarations for the authoritative import paths and public API.

## Asset generation and deployment

The demo keeps source JPEGs in `demo/frames/masters/` and generated WebP files in `demo/public/frames/`.

Run:

```bash
npm run images:webp
npm run images:prelude
```

The frame conversion uses `sharp`. The current WebP settings are quality `84` and effort `3`.

The root `vercel.json` installs dependencies, runs `npm run build:demo`, and publishes `demo/dist`. For this configuration, the Vercel Root Directory must be the repository root. The alternate `demo/vercel.json` applies when the Vercel project is configured with `demo` as its Root Directory.

## Current boundaries

The current implementation focuses on the viewer and its integration boundary. A few concerns remain the responsibility of the application integrating it:

- Autoplay behavior.
- Browser-level end-to-end testing and visual regression checks in CI.

These are separate from the core rotation, rendering, and layout behavior implemented here.
