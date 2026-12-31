---
name: liquid-glass
description: Use the Vue 3 Liquid Glass kit in a Vue or Nuxt app. Find live examples, add components with the shadcn-vue CLI, configure CSS and test keyboard and motion behavior.
---

# Liquid Glass for Vue

1. Check for Vue 3.5+, Tailwind CSS 4 and a `components.json` in the consuming application (`npx shadcn-vue init` makes it). Add components with `npx shadcn-vue@2.9.0 add https://liquid.negarholdings.com/vue/r/<slug>.json`, or `liquid-glass.json` for all of them. The CLI copies the source into `components/liquid-glass/` and adds `@ui-sdk` where it is needed. To use the built package instead, see [README](../../README.md).
2. Import from the component's own file, such as `@/components/liquid-glass/glass-tabs`, or from `@/components/liquid-glass` when all of them are installed. No stylesheet is needed. With the built package, import from `nuxt-vue-liquid-glass` and add `nuxt-vue-liquid-glass/style.css` once. Use slots for content and `v-model` for controlled values.
3. Find the relevant component in [the catalog](../../src/docs/content.ts). Its `hero` and `examples` IDs match [Vue filenames](../../src/docs/demos). Use the actual file as the API example. Adapt labels to the page language. The example layouts use Tailwind CSS 4. Icon examples use `@hugeicons/vue` with `@hugeicons/core-free-icons`.
4. Run `npm run docs` for local Markdown under `public/vue/docs`. The full guide is `public/vue/llms-full.txt`. For a source-only installation, `public/vue/r/index.json` lists the bundles. Each `public/vue/r/<slug>.json` contains file targets, sources and package dependencies. Preserve relative imports and licensing, and configure Tailwind CSS 4 to scan the copied files.
5. Check SSR and keyboard navigation, including focus return for dialogs. Verify default motion, reduced motion and the fallback with WebGL2 disabled. Test the narrowest supported viewport with real labels.

| Need | Starting point |
| --- | --- |
| Trigger an action | `GlassButton` or `GlassActionButton` for an async result |
| Deliberate confirmation | `GlassSlideToConfirm` |
| Choose a view or option | `GlassTabs`, `GlassSelect` |
| Move between the main sections of an app | `GlassTabBar`, `GlassTabBarPanel` |
| Organize actions | `GlassButtonGroup`, `GlassMenu`, `GlassDropdownMenu` |
| Form controls | `GlassInput`, `GlassDateReel`, `RangeSlider`, `Checkbox`, `Switch` |
| Search across collections | `GlassSearch` |
| Show information | `GlassBadge`, `GlassCard`, `GlassAccordion`, `GlassCounter` |
| Transient UI | `GlassDialog`, `GlassPopover`, `GlassToaster` |
| Full-page transition | `sweepPage` with a standard navigation fallback |
