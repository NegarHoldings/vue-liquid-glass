/** The docs' sentences are written for Vue. This says the same for Svelte: whole sentences first, then names. */
const SENTENCES: [string, string][] = [
  ['Glass components for Vue 3. Try a live example, then copy its Vue file into your app.', 'Glass components for Svelte 5 and SvelteKit. Try a live example, then copy its code into your app.'],
  ['Add components with the shadcn-vue CLI, or copy the folder by hand.', 'Add the Svelte components with the shadcn-svelte CLI, as a package, or copy the folder by hand.'],
  ['A real `<button>` (or your own element with `asChild`)', 'A real `<button>` (or your own element with `render`)'],
  ['put its trigger on the three dots with `asChild`', "put its trigger on the three dots with the trigger's `render` snippet"],
  ["put the trigger on one of the group's items with `asChild`", "put the trigger on one of the group's items with its `render` snippet"],
  ['`asChild` puts it on an element of your own', 'a `render` snippet puts it on an element of your own'],
  ['`v-model` say which card is open', '`bind:value` says which card is open'],
  ['`v-model` control it', '`bind:value` controls it'],
  ['`GlassButton` takes its icon as `icon`', '`GlassButton` takes its icon as an `icon` snippet'],
]
const NAMES: [RegExp, string | ((...found: string[]) => string)][] = [
  [/@(ui-sdk|hugeicons)\/vue/g, '@$1/svelte'],
  [/\bVue 3(?: and Nuxt)?\b/g, 'Svelte 5'],
  [/\bVue\b/g, 'Svelte'],
  [/v-model:(\w+)/g, 'bind:$1'],
  [/v-model/g, 'bind:value'],
  [/@click/g, 'onclick'],
  [/@(?!ui-sdk)([a-z]+)-([a-z])([a-z]*)/g, (_, a, b, c) => 'on' + a![0]!.toUpperCase() + a!.slice(1) + b!.toUpperCase() + c],
  // `:min-width="3"` is `minWidth={3}`.
  [/(^|[`\s]):([a-z]+(?:-[a-z]+)*)="([^"]*)"/g, (_, before, name, value) => before + name!.replace(/-(\w)/g, (_, letter) => letter.toUpperCase()) + '={' + value + '}'],
  [/\b(highlight|fill|input)ClassName\b/g, '$1Class'],
  [/\bclassName\b/g, 'class'],
  [/\basChild\b/g, 'render'],
]
export function svelteText(text: string) {
  for (const [from, to] of SENTENCES) text = text.replaceAll(from, to)
  for (const [from, to] of NAMES) text = text.replace(from, to as string)
  return text
}
