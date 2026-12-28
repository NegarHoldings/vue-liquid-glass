# Contributing

Issues and pull requests are welcome. The components began as those of [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass) for React 4.0.7. From 4.0.8 on this project has versions of its own, and changes to how a component looks or behaves are welcome here. Fixes to the Vue side, the types, the documentation and the site belong here.

## Set up

Use a Node.js version that Nuxt 4.7.1 supports (`^22.22.3 || ^24.15.0 || >=26.0.0`).

```sh
npm ci
npm run typecheck
npm run dev
```

Run `npm run typecheck` once before the first build: it writes the TypeScript configuration that the library build reads.

| Command | What it does |
| --- | --- |
| `npm run dev` | The site, with hot reload |
| `npm run typecheck` | Checks the components, the examples and the site |
| `npm run build:lib` | The package: ES modules, types and CSS in `lib/` |
| `npm run archive` | The package as a `.tgz` in `public/` |
| `npm run docs` | The Markdown pages, `llms.txt` and the component registry |
| `npm run og` | The share images in `public/og`, drawn from the running site. Run it after adding or renaming a page |
| `npm run generate` | The static site in `.output/public`, checked |
| `npm run build` | The site as a Node.js server |

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/components/liquid-glass` | The components. They import only Vue, `@ui-sdk` and each other |
| `src/docs` | The catalogue, the pages, the changelog and the live examples |
| `src/site` | The website |
| `scripts` | Writes and checks the registry and the Markdown |
| `tests` | Browser tests, and tests that install the package in new Vue and Nuxt projects |

`public/docs`, `public/r`, `public/llms*.txt` and `public/changelog.md` are written by `npm run docs`. Do not edit them.

## Test

```sh
npx playwright install chromium webkit
npm run test:e2e
npm run archive
npm run test:consumer:vue
npm run test:consumer:nuxt
```

To test a production build, run `DOCS_ALL=1 npm run build`, which includes the examples the public pages leave out. Start it with `NITRO_HOST=127.0.0.1 NITRO_PORT=3434 node .output/server/index.mjs`, and in another terminal:

```sh
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3434 npm run test:e2e
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3434 npm run test:webkit
```

## Publish

A push to `main` builds the site, checks it and publishes it to GitHub Pages ([the workflow](.github/workflows/pages.yml)). To build it the same way here:

```sh
npm run generate
```
