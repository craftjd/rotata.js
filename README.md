# rotata.js

A 360° product viewer built with TypeScript. The project includes a framework-independent viewer core, a React integration, and a Vite-based demo.

The viewer renders a sequence of product images to a canvas and supports pointer-driven rotation, momentum-based interaction, responsive layout, and progressive image loading.

## Project structure

| Package or directory | Purpose                                                                   |
| -------------------- | ------------------------------------------------------------------------- |
| `packages/rotata`    | Viewer implementation, browser entry point, and framework-independent API |
| `packages/react`     | React component and hook for integrating the viewer                       |
| `demo/`              | Vite application demonstrating the viewer in a product-page layout        |
| `docs/`              | Architecture and implementation notes                                     |

The core implementation is in `packages/rotata/src/`. The smaller modules in `src/lib/` contain the interaction, frame, loading, and layout logic. The viewer lifecycle and DOM integration are coordinated by `src/rotata.ts`.

See [Architecture](docs/architecture.md) for an explanation of the main components and implementation decisions.

## Requirements

- Node.js 18 or later
- npm 9 or later

The project uses npm workspaces. Run commands from the repository root unless otherwise noted.

## Getting started

Install dependencies:

```bash
npm install
```

If npm asks whether to run native dependency scripts, allow the scripts required by `esbuild` and `sharp`.

Start the demo:

```bash
npm run dev:demo
```

The development server runs on port `5173`.

## Useful commands

| Command                  | Purpose                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------- |
| `npm run dev:demo`       | Start the Vite demo                                                                     |
| `npm run test`           | Run the test suite                                                                      |
| `npm run ci:full`        | Run linting, formatting checks, type checking, coverage checks, and package/demo builds |
| `npm run build`          | Build the packages                                                                      |
| `npm run build:demo`     | Build the demo                                                                          |
| `npm run lint`           | Run ESLint                                                                              |
| `npm run format:check`   | Check formatting                                                                        |
| `npm run images:webp`    | Convert 360° masters to WebP (`public/frames/` + phone `public/frames/mobile-1280/`)    |
| `npm run images:prelude` | Generate the desktop and mobile prelude images                                          |

`npm run ci:full` runs the same main checks used by the GitHub Actions workflow.

If the image conversion command fails with `Cannot find package sharp`, install the demo workspace's dependency from the repository root:

```bash
npm install sharp@0.34.5 -w demo
```

## Using the packages

### Core API

The core package exposes `createRotata` for creating a viewer instance. It also provides a browser IIFE build for script-tag integration.

```ts
import { createRotata } from 'rotata';

const viewer = createRotata(element, {
    imagePaths
});
```

The browser build exposes `Rotata.create`:

```js
Rotata.create(element, { imagePaths });
```

The exact import path and available options depend on the package entry point being used; see the package exports and TypeScript definitions for the current API.

### React

The React package provides two integration styles:

- `<Rotata />` for a component-managed viewer.
- `useRotata` for applications that need to manage their own surrounding markup.

When using `useRotata` without `<Rotata />`, import the shared chrome stylesheet:

```ts
import '@rotata/react/chrome.css';
```

The React integration and its lifecycle considerations are described in [Architecture](docs/architecture.md).

## Demo assets and deployment

The source JPEG images are kept in `demo/frames/masters/`. The generated WebP images in `demo/public/frames/` are the assets served by the demo.

The image pipeline uses `sharp` to generate WebP files. The current output settings are quality `84` and effort `3`.

The root `vercel.json` builds the demo with `npm run build:demo` and publishes `demo/dist`. When configuring Vercel, set the project Root Directory to the repository root. A separate `demo/vercel.json` is present for deployments that intentionally use `demo` as the Root Directory.

## Further reading

- [Architecture and implementation](docs/architecture.md)
