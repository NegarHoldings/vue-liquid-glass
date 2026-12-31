<div align="center">

<a href="https://liquid.negarholdings.com/vue/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/images/banner-dark.webp">
    <img src=".github/images/banner-light.webp" alt="Liquid Glass: What a Vue! Liquid glass components with real refraction, for Vue 3 and Nuxt." width="100%">
  </picture>
</a>

<br><br>

[![Version](https://img.shields.io/badge/version-4.0.10-0b0b0c?style=flat-square)](https://liquid.negarholdings.com/vue/changelog/)
[![Vue 3.5+](https://img.shields.io/badge/Vue-3.5+-42b883?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![Nuxt 4](https://img.shields.io/badge/Nuxt-4-00dc82?style=flat-square&logo=nuxt&logoColor=white)](https://nuxt.com)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![MIT License](https://img.shields.io/badge/license-MIT-3291ff?style=flat-square)](LICENSE)

**[Website](https://liquid.negarholdings.com/vue/)** · **[Documentation](https://liquid.negarholdings.com/vue/docs/)** · **[Changelog](https://liquid.negarholdings.com/vue/changelog/)** · **[Report an issue](https://github.com/NegarHoldings/vue-liquid-glass/issues)**

</div>

<a href="https://liquid.negarholdings.com/film/liquid-glass-for-vue.mp4">
  <img src=".github/images/film.webp" alt="Watch the film: Liquid Glass for Vue, 41 seconds" width="100%">
</a>

## What it is

Glass that bends what is behind it, drawn with WebGL2, in 22 components you copy into your project and own.

- **Real refraction.** Each surface bends, frosts and lights the page behind it, and follows a press or a drag.
- **Made for Vue.** Slots, events, `v-model` and full TypeScript types.
- **Ready for Nuxt.** The controls are in the server's HTML. No module, no `ClientOnly`.
- **Never a blank box.** Without WebGL2 the same components fall back to CSS glass, and phones that the full shader would hold up get a small one.
- **For everyone.** Keyboard, screen readers, reduced motion, dark mode and right-to-left pages.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/components-dark.webp">
  <img src=".github/images/components-light.webp" alt="Tab bar, card, menu, date reel, slider, switch, checkbox, button group, tabs, slide to confirm and search, all in glass" width="100%">
</picture>

Using Svelte? There is [Liquid Glass for Svelte](https://liquid.negarholdings.com/svelte/), with the same components.

## Quick start

You need Vue 3.5+, Tailwind CSS 4 and a `components.json`, which `npx shadcn-vue init` makes. Then add every component:

```sh
npx shadcn-vue@2.9.0 add https://liquid.negarholdings.com/vue/r/liquid-glass.json
```

Or only the one you want:

```sh
npx shadcn-vue@2.9.0 add https://liquid.negarholdings.com/vue/r/tabs.json
```

The source lands in `components/liquid-glass/`. There is no stylesheet to import.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton, GlassTabs, Switch } from '@/components/liquid-glass'

const view = ref('week')
const alerts = ref(true)
const options = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]
</script>

<template>
  <GlassTabs v-model="view" aria-label="View" :options="options" />
  <Switch v-model="alerts" label="Notifications" />
  <GlassButton>Save</GlassButton>
</template>
```

With a single component installed, import from its own file, such as `@/components/liquid-glass/glass-tabs`.

> [!TIP]
> Glass needs something to bend. Put it over a photo, a pattern, text or colour to see the refraction.

<details>
<summary><b>Dark mode</b></summary>

<br>

The glass reads the colours of your page, so it follows the theme system you use. To switch by hand, set `data-theme="dark"` or `class="dark"` on an ancestor.

</details>

<details>
<summary><b>As a package, without Tailwind</b></summary>

<br>

Download the `.tgz` from [Installation](https://liquid.negarholdings.com/vue/docs/installation/) and install the file:

```sh
npm install ./nuxt-vue-liquid-glass-4.0.10.tgz
```

Import from `nuxt-vue-liquid-glass`, and add `nuxt-vue-liquid-glass/style.css` once: in `src/main.ts`, or in the `css` array of `nuxt.config.ts`.

</details>

<details>
<summary><b>With a coding agent</b></summary>

<br>

Point it at [llms.txt](https://liquid.negarholdings.com/vue/llms.txt), or give it [the skill](skills/liquid-glass/SKILL.md) in this repository.

</details>

## Components

| | |
| --- | --- |
| **Actions** | [Button](https://liquid.negarholdings.com/vue/docs/button/) · [Action Button](https://liquid.negarholdings.com/vue/docs/action-button/) · [Button Group](https://liquid.negarholdings.com/vue/docs/button-group/) · [Slide to Confirm](https://liquid.negarholdings.com/vue/docs/slide-to-confirm/) |
| **Navigation** | [Tab Bar](https://liquid.negarholdings.com/vue/docs/tab-bar/) · [Tabs](https://liquid.negarholdings.com/vue/docs/tabs/) · [Search](https://liquid.negarholdings.com/vue/docs/search/) |
| **Inputs** | [Input](https://liquid.negarholdings.com/vue/docs/input/) · [Select](https://liquid.negarholdings.com/vue/docs/select/) · [Slider](https://liquid.negarholdings.com/vue/docs/slider/) · [Switch](https://liquid.negarholdings.com/vue/docs/switch/) · [Checkbox](https://liquid.negarholdings.com/vue/docs/checkbox/) · [Date Reel](https://liquid.negarholdings.com/vue/docs/date-reel/) |
| **Overlays** | [Dialog](https://liquid.negarholdings.com/vue/docs/dialog/) · [Popover](https://liquid.negarholdings.com/vue/docs/popover/) · [Menu](https://liquid.negarholdings.com/vue/docs/menu/) · [Dropdown Menu](https://liquid.negarholdings.com/vue/docs/dropdown-menu/) · [Toast](https://liquid.negarholdings.com/vue/docs/toast/) |
| **Content** | [Card](https://liquid.negarholdings.com/vue/docs/card/) · [Badge](https://liquid.negarholdings.com/vue/docs/badge/) · [Accordion](https://liquid.negarholdings.com/vue/docs/accordion/) |
| **Effects** | [Sweep](https://liquid.negarholdings.com/vue/docs/sweep/) |

Each page has a live example, its code, the API and the command that installs it.

## Contributing

```sh
npm ci
npm run dev
```

[CONTRIBUTING.md](CONTRIBUTING.md) has the commands, the tests and how the site is published. The components began as those of [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass) for React 4.0.7. From 4.0.8 on this project has versions of its own.

## License

[MIT](LICENSE). The Vue version of [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass) by Bilal Abdullah Gürşen. All credits are in [ATTRIBUTION.md](ATTRIBUTION.md).

<br>

<div align="center">
<sub>Supported by <a href="https://negarholdings.com/"><b>Negar Holdings</b></a></sub>
</div>
