import type { ComponentPage, Page, Prop } from './content.ts'
import { catalog as vueCatalog, guides as vueGuides } from './content.ts'
import type { Block } from './blocks.ts'
import { blocksOf } from './page-blocks.ts'
import { archiveOf, type Section } from './guides.ts'
import { svelteCode, usage } from './svelte-code.ts'
import { svelteText } from './svelte-text.ts'
import type { L } from '../site/i18n.ts'

/** The Svelte docs: the pages of the Vue ones, with Svelte's code, names and types. */
const t = (en: string): L => ({ en })
const say = (text: L): L => t(svelteText(text.en))

const SNIPPET = 'string | Snippet'
/** The rows Svelte has under another name, type or description. `null`: a row Svelte has not. */
const ROWS: Record<string, Partial<Omit<Prop, 'description'>> & { description?: string } | null> = {
  'button|icon / #icon': { name: 'icon', type: 'Snippet', description: 'An icon beside the label (e.g. a Hugeicons icon).' },
  'button|asChild': { name: 'render', type: 'Snippet<[{ props, children }]>', default: undefined, description: 'Put the glass on an element of your own, a link for one: spread `props` on it and render `children` inside.' },
  'action-button|default slot': { name: 'children', type: 'Snippet' },
  'action-button|onAction': { description: 'Required. Return a Promise to stay pending until it settles.' },
  'action-button|#pending / #success / #error': null,
  'action-button|pendingLabel': { default: 'children' },
  'action-button|successLabel': { default: 'children' },
  'action-button|errorLabel': { default: 'children' },
  'action-button|icon / #icon': { name: 'icon', type: 'Snippet' },
  'action-button|…rest': { description: "Passed to UI SDK's Button and on to the `<button>`: `disabled`, `focusableWhenDisabled`, `type` and any attribute (not `onclick`: use `onAction`)." },
  'tabs|#label / #icon': { name: 'label / icon', type: 'Snippet<[{ option, selected }]>', description: "Draws an option's label or icon your way." },
  'tab-bar|#icon': { name: 'icon', type: 'Snippet<[{ item }]>' },
  'badge|default slot': { name: 'label / children', type: 'string / Snippet', description: 'The text: one short word, as `label` or between the tags.' },
  'slide-to-confirm|default slot': { name: 'label / children', type: 'string / Snippet', description: "The instruction in the track, and the slider's accessible name: as `label` or as text between the tags." },
  'slide-to-confirm|onConfirm': { description: 'Required. Runs when the thumb reaches the end. Return a Promise to keep the pending state.' },
  'slide-to-confirm|icon / #icon': { name: 'icon', type: 'Snippet' },
  'card|default slot': { name: 'children', type: 'Snippet' },
  'slider|@change': { name: 'onValueChange' },
  'switch|v-model': { name: 'bind:checked' },
  'switch|@change': { name: 'onCheckedChange' },
  'checkbox|v-model': { name: 'bind:checked' },
  'checkbox|@change': { name: 'onCheckedChange' },
  'select|empty / #empty': { name: 'empty' },
  'button-group|GlassButtonGroupItem asChild': { name: 'GlassButtonGroupItem render', type: 'Snippet<[{ props, children }]>', default: undefined, description: 'Draws the item on an element of your own (a link, which stays a link) instead of a `<button>`: spread `props` on it. Otherwise it takes button attributes (`onclick`, `disabled`…); a disabled item stays reachable with the arrow keys and does nothing when pressed.' },
  'dropdown-menu|GlassDropdownMenuTrigger asChild': { name: 'GlassDropdownMenuTrigger render', type: 'Snippet<[{ props }]>', default: undefined, description: 'Put the trigger on an element of your own (a `GlassButtonGroupItem`) instead of a glass button of its own: spread `props` on it.' },
  'menu|GlassMenuTrigger asChild': { name: 'GlassMenuTrigger render', type: 'Snippet<[{ props }]>', default: undefined, description: "Put the trigger on an element of your own (a `GlassButtonGroupItem`) instead of a glass button of its own: spread `props` on it. The group's glass grows into the menu." },
  'menu|GlassMenuCheckboxItem checked / defaultChecked / onCheckedChange': { name: 'GlassMenuCheckboxItem bind:checked / defaultChecked / onCheckedChange' },
  'menu|GlassMenuRadioGroup value / defaultValue / onValueChange': { name: 'GlassMenuRadioGroup bind:value / defaultValue / onValueChange' },
  'menu|GlassMenuGroup / GlassMenuLabel': { type: 'children' },
  'menu|GlassMenuSub / GlassMenuSubTrigger / GlassMenuSubContent': { type: 'children' },
  'search|layers[].items': { type: '{ value: string; label: string; description?: string; icon?: Snippet; keywords?: string[]; disabled?: boolean }[]' },
  'search|v-model': { name: 'bind:query' },
  'search|empty / #empty': { name: 'empty' },
  'input|start / #start': { name: 'start' },
  'input|end / #end': { name: 'end' },
  'dialog|GlassDialogTrigger asChild': { name: 'GlassDialogTrigger render', type: 'Snippet<[{ props }]>', default: undefined, description: 'Put the trigger on an element of your own (your button, a `GlassButtonGroupItem`) instead of a GlassButton: spread `props` on it.' },
  'accordion|GlassAccordionPrevious / Next / Close': { description: "Pills: the kit's own `GlassButton`, as 36 px discs. `class` places them, `aria-label` names them in your language (default `Previous`, `Next`, `Close`), and `children` replaces the icon." },
  'toast|GlassToaster #default': { name: 'GlassToaster children', type: 'Snippet<[toast, item]>' },
  'toast|GlassToast icon': { type: 'Snippet | null' },
  'toast|GlassToastTitle / GlassToastDescription': { type: 'children, class', description: "The toast's title and description; the toast's own text when they have no children." },
}
export const SVELTE_ROWS = Object.keys(ROWS)
function rowOf(slug: string, row: Prop): Prop[] {
  const own = ROWS[slug + '|' + row.name]
  if (own === null) return []
  const words = (text?: string) => text && svelteText(text).replaceAll('VNodeChild', SNIPPET)
  const base = { name: words(row.name)!, type: words(row.type)!, default: words(row.default), description: say(row.description) }
  if (!own) return [base]
  const { description, ...rest } = own
  return [{ ...base, ...rest, ...(description ? { description: t(description) } : {}) }]
}

const words = <P extends Page>(page: P): P => ({ ...page, title: say(page.title), description: say(page.description) })
export const guides: Page[] = vueGuides.map(words)
export const catalog: ComponentPage[] = vueCatalog.map(page => ({
  ...words(page),
  signature: say(page.signature),
  use: page.use.map(say), avoid: page.avoid.map(say),
  ...(page.a11y ? { a11y: say(page.a11y) } : {}),
  examples: page.examples.map(demo => ({ ...demo, ...(demo.title ? { title: t(svelteText(demo.title.en).replace('(render)', '(with render)')) } : {}) })),
  props: page.props.flatMap(row => rowOf(page.slug, row)),
}))
export const pages: Page[] = [...guides, ...catalog]

const vuePages = new Map<string, Page>([...vueGuides, ...vueCatalog].map(page => [page.slug, page]))
export function svelteBlocksOf(page: Page): Block[] {
  let code = 0
  return blocksOf(vuePages.get(page.slug)!).map((block): Block => {
    if (block.type === 'p' || block.type === 'h' || block.type === 'note') return { ...block, text: say(block.text) }
    if (block.type === 'list') return { ...block, items: block.items.map(say) }
    if (block.type === 'demo') return { ...block, ...(block.title ? { title: say(block.title) } : {}) }
    if (block.type !== 'code') return block
    // (Plain TypeScript is the same but for where the kit is.)
    const own = svelteCode[page.slug]?.[code++]
    return own ? { ...block, title: own.includes('<') && !own.startsWith('const id') ? block.title.replace(/\.(vue|ts)$/, '.svelte') : block.title, code: own }
      : { ...block, code: block.code.replace(/@(\/components\/liquid-glass\/[\w-]+)/g, '#lib$1.ts') }
  })
}

/** The guides' own sections. `version` and `dependencies` are the Svelte kit's. */
export const svelteSections = (kit: { version: string; dependencies: Record<string, string> }): Record<string, Section[]> => ({
  installation: [
    {
      title: t('Requirements'),
      items: [
        t('Svelte 5.33+, with SvelteKit or Vite'),
        t('Tailwind CSS v4'),
        t('A `components.json`. `npx shadcn-svelte init` makes it. Where it asks for the import aliases, take your own name for `src/lib`: `#lib` in SvelteKit 3, `$lib` in SvelteKit 2.'),
      ],
    },
    { title: t('With the CLI'), body: t('Every component page has its own command. This one installs all of them into `src/lib/components/liquid-glass/`:'), install: 'liquid-glass' },
    {
      title: t('First component'),
      body: t('Every part is a component in a file of its own. Bind a value with `bind:value`, and give it icons and labels of your own as snippets. The examples import from `#lib`, as a new SvelteKit app does; in SvelteKit 2 write `$lib`.'),
      file: 'Toolbar.svelte', code: usage,
    },
    {
      title: t('By hand'),
      body: t('Copy `src/lib/liquid-glass/` from the repository into your project as `src/lib/components/liquid-glass/`, with its MIT license. There is no CSS file (the components inject the few rules they need). The behaviour comes from UI SDK:'),
      file: 'terminal', code: Object.entries(kit.dependencies).reduce((line, [name, version]) => `${line} ${name}@${version}`, 'npm install'),
    },
    {
      title: t('Dark mode'),
      body: t('The glass reads its colours from your CSS (the nearest opaque background and the element\u2019s own colours), so it follows whatever theme system you use. To switch by hand with `data-theme="dark"` on the html element, tell Tailwind:'),
      file: 'app.css', code: "@import 'tailwindcss';\n@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));",
    },
    { title: t('SvelteKit'), body: t('The controls are in the server HTML and the glass starts after Svelte hydrates. No `browser` check or `ssr = false` is needed.') },
    {
      title: t('As a package'),
      body: t('To keep the source out of your project, download the built package into it and install the file. It has its own compiled CSS, so Tailwind is not needed. Import from `svelte-liquid-glass` and add `svelte-liquid-glass/style.css` once.'),
      file: 'terminal', code: `npm install ./${archiveOf('svelte-liquid-glass', kit.version)}`, download: true,
    },
    {
      title: t('Coming from Vue'),
      items: [
        t('`v-model` is `bind:value` (`bind:checked` on a Switch and a Checkbox, `bind:open` on whatever opens).'),
        t('Slots are snippets: `icon`, `label`, `render`, and `children` for what is between the tags.'),
        t('`as-child` is a `render` snippet: spread the `props` it is given on your element.'),
        t('Events are props: `onclick`, `onValueChange`, `onOpenChange`.'),
      ],
    },
  ],
  ai: [
    { title: t('Component index'), body: t('A concise list of the Svelte pages and their Markdown links.'), href: '/svelte/llms.txt' },
    { title: t('Full reference'), body: t('All Svelte examples and API tables in a single text file.'), href: '/svelte/llms-full.txt' },
    { title: t('Source registry'), body: t('The registry lists the source files and dependencies for each component. Its JSON files can also be read offline.'), href: '/svelte/r/index.json' },
  ],
})

/** The files a component's page installs, first the one it is about. Vue has a component's parts in one file, Svelte each in its own. */
const PARTS: Record<string, string[]> = {
  tabs: ['glass-tabs', 'glass-counter', 'glass-lens'],
  'tab-bar': ['glass-tab-bar', 'glass-tab-bar-panel'],
  'button-group': ['glass-button-group', 'glass-button-group-item', 'glass-button-group-separator', 'glass-button-group-text'],
  input: ['glass-input', 'glass-input-error'],
  accordion: ['', '-list', '-item', '-trigger', '-content', '-previous', '-next', '-close'].map(part => 'glass-accordion' + part),
  toast: ['glass-toaster', 'glass-toast'],
  slider: ['controls/range-slider'], switch: ['controls/switch'], checkbox: ['controls/checkbox'],
}
const PLAIN = ['dropdown-menu', 'popover', 'menu', 'dialog', 'sweep']
export const svelteFiles = (slug: string, entry: string) => PARTS[slug]?.map(name => name + '.svelte') ?? [entry + (PLAIN.includes(slug) ? '.ts' : '.svelte')]
