<div align="center">

<a href="https://negarholdings.github.io/vue-liquid-glass/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/images/banner-dark.webp">
    <img src=".github/images/banner-light.webp" alt="Liquid Glass: What a Vue! Liquid glass components with real refraction, for Vue 3 and Nuxt." width="100%">
  </picture>
</a>

<br><br>

[![Version](https://img.shields.io/badge/version-4.0.7-0b0b0c?style=flat-square)](https://negarholdings.github.io/vue-liquid-glass/changelog/)
[![Vue 3.5+](https://img.shields.io/badge/Vue-3.5+-42b883?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![Nuxt 4](https://img.shields.io/badge/Nuxt-4-00dc82?style=flat-square&logo=nuxt&logoColor=white)](https://nuxt.com)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![MIT License](https://img.shields.io/badge/license-MIT-3291ff?style=flat-square)](LICENSE)

**[Website](https://negarholdings.github.io/vue-liquid-glass/)** · **[Documentation](https://negarholdings.github.io/vue-liquid-glass/docs/)** · **[Changelog](https://negarholdings.github.io/vue-liquid-glass/changelog/)** · **[Report an issue](https://github.com/NegarHoldings/vue-liquid-glass/issues)**

</div>

## What it is

Glass that bends what is behind it, drawn with WebGL2, in 22 components you copy into your project and own.

- **Real refraction.** Each surface bends, frosts and lights the page behind it, and follows a press or a drag.
- **Made for Vue.** Slots, events, `v-model` and full TypeScript types.
- **Ready for Nuxt.** The controls are in the server's HTML. No module, no `ClientOnly`.
- **Never a blank box.** Without WebGL2 the same components fall back to CSS glass.
- **For everyone.** Keyboard, screen readers, reduced motion, dark mode and right-to-left pages.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/components-dark.webp">
  <img src=".github/images/components-light.webp" alt="Tab bar, card, menu, date reel, slider, switch, checkbox, button group, tabs, slide to confirm and search, all in glass" width="100%">
</picture>

## Quick start

You need Vue 3.5+, Tailwind CSS 4 and a `components.json`, which `npx shadcn-vue init` makes. Then add every component:

```sh
npx shadcn-vue@2.9.0 add https://negarholdings.github.io/vue-liquid-glass/r/liquid-glass.json
```

Or only the one you want:

```sh
npx shadcn-vue@2.9.0 add https://negarholdings.github.io/vue-liquid-glass/r/tabs.json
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

Download the `.tgz` from [Installation](https://negarholdings.github.io/vue-liquid-glass/docs/installation/) and install the file:

```sh
npm install ./nuxt-vue-liquid-glass-4.0.7.tgz
```

Import from `nuxt-vue-liquid-glass`, and add `nuxt-vue-liquid-glass/style.css` once: in `src/main.ts`, or in the `css` array of `nuxt.config.ts`.

</details>

<details>
<summary><b>With a coding agent</b></summary>

<br>

Point it at [llms.txt](https://negarholdings.github.io/vue-liquid-glass/llms.txt), or give it [the skill](skills/liquid-glass/SKILL.md) in this repository.

</details>

## Components

| | |
| --- | --- |
| **Actions** | [Button](https://negarholdings.github.io/vue-liquid-glass/docs/button/) · [Action Button](https://negarholdings.github.io/vue-liquid-glass/docs/action-button/) · [Button Group](https://negarholdings.github.io/vue-liquid-glass/docs/button-group/) · [Slide to Confirm](https://negarholdings.github.io/vue-liquid-glass/docs/slide-to-confirm/) |
| **Navigation** | [Tab Bar](https://negarholdings.github.io/vue-liquid-glass/docs/tab-bar/) · [Tabs](https://negarholdings.github.io/vue-liquid-glass/docs/tabs/) · [Search](https://negarholdings.github.io/vue-liquid-glass/docs/search/) |
| **Inputs** | [Input](https://negarholdings.github.io/vue-liquid-glass/docs/input/) · [Select](https://negarholdings.github.io/vue-liquid-glass/docs/select/) · [Slider](https://negarholdings.github.io/vue-liquid-glass/docs/slider/) · [Switch](https://negarholdings.github.io/vue-liquid-glass/docs/switch/) · [Checkbox](https://negarholdings.github.io/vue-liquid-glass/docs/checkbox/) · [Date Reel](https://negarholdings.github.io/vue-liquid-glass/docs/date-reel/) |
| **Overlays** | [Dialog](https://negarholdings.github.io/vue-liquid-glass/docs/dialog/) · [Popover](https://negarholdings.github.io/vue-liquid-glass/docs/popover/) · [Menu](https://negarholdings.github.io/vue-liquid-glass/docs/menu/) · [Dropdown Menu](https://negarholdings.github.io/vue-liquid-glass/docs/dropdown-menu/) · [Toast](https://negarholdings.github.io/vue-liquid-glass/docs/toast/) |
| **Content** | [Card](https://negarholdings.github.io/vue-liquid-glass/docs/card/) · [Badge](https://negarholdings.github.io/vue-liquid-glass/docs/badge/) · [Accordion](https://negarholdings.github.io/vue-liquid-glass/docs/accordion/) |
| **Effects** | [Sweep](https://negarholdings.github.io/vue-liquid-glass/docs/sweep/) |

Each page has a live example, its code, the API and the command that installs it.

## Contributing

```sh
npm ci
npm run dev
```

[CONTRIBUTING.md](CONTRIBUTING.md) has the commands, the tests and how the site is published. The components follow [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass) 4.0.7 for React, so a change to how one looks or behaves usually belongs there first.

## License

[MIT](LICENSE). The Vue version of [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass) by Bilal Abdullah Gürşen. All credits are in [ATTRIBUTION.md](ATTRIBUTION.md).

<br>

<div align="center">
<sub>Supported by <a href="https://negarholdings.com/"><b>Negar Holdings</b></a></sub>
</div>
