/** The code of the pages in blocks.ts, written for Svelte: one text for each `code` block, in the same order. */
/** A new SvelteKit app's own name for src/lib. It asks for whole file names. */
const LIB = '#lib/components/liquid-glass'
const script = (body: string) => `<script lang="ts">\n${body.trim().split('\n').map(line => line && '  ' + line).join('\n')}\n</script>`
const file = (body: string, markup: string) => script(body) + '\n\n' + markup.trim()
const ICONS = "import { HugeiconsIcon } from '@hugeicons/svelte'"

export const usage = file(`import GlassButton from '${LIB}/glass-button.svelte'
import GlassTabs from '${LIB}/glass-tabs.svelte'

let view = $state('week')
const options = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]`, `<GlassTabs bind:value={view} aria-label="View" {options} />
<GlassButton material="tinted" class="bg-sky-500 text-white">
  Save
</GlassButton>`)

const ownPopup = (opening: string, offset: string, body: string) => file(`import GlassPopupAnchor from '${LIB}/glass-popup-anchor.svelte'
import GlassPopupSurface from '${LIB}/glass-popup-surface.svelte'
import { useGlassPopup } from '${LIB}/popup.svelte.ts'

const popup = useGlassPopup(${opening})`, `<MenuTrigger data-glass-host class="rounded-full px-5 h-12 bg-white/60 dark:bg-white/10">
  <GlassPopupAnchor {popup} />
  ${body.includes('list') ? '<span>Actions</span>' : 'Options'}
</MenuTrigger>
<MenuContent data-glass-popup data-glass-skip sideOffset={${offset}} class="rounded-3xl p-1.5">
  <GlassPopupSurface {popup} />
  ${body.trim().split('\n').join('\n  ')}
</MenuContent>`)

export const svelteCode: Record<string, string[]> = {
  layout: [
    file(`import GlassSurfaceProvider from '${LIB}/glass-surface-provider.svelte'

let { children } = $props()`, `<GlassSurfaceProvider surface="liquid">
  {@render children()}
</GlassSurfaceProvider>`),
    file(`${ICONS}
import { SkipBackIcon, SkipForwardIcon, PlayIcon, Redo02Icon, ScissorsIcon, Undo02Icon } from '@hugeicons/core-free-icons'
import GlassButton from '${LIB}/glass-button.svelte'
import GlassButtonGroup from '${LIB}/glass-button-group.svelte'
import GlassButtonGroupItem from '${LIB}/glass-button-group-item.svelte'
import GlassButtonGroupSeparator from '${LIB}/glass-button-group-separator.svelte'

// Good: one 40 px row. Actions that belong together share a group, icons carry the
// actions, the action that cannot run is disabled, and one tinted button is the main action.`, `<header class="flex h-14 items-center gap-2 px-4">
  <span class="text-sm font-semibold">Untitled project</span>
  <GlassButtonGroup aria-label="Transport" class="mx-auto">
    <GlassButtonGroupItem aria-label="Back 2 seconds"><HugeiconsIcon icon={SkipBackIcon} /></GlassButtonGroupItem>
    <GlassButtonGroupItem aria-label="Play"><HugeiconsIcon icon={PlayIcon} /></GlassButtonGroupItem>
    <GlassButtonGroupItem aria-label="Forward 2 seconds"><HugeiconsIcon icon={SkipForwardIcon} /></GlassButtonGroupItem>
  </GlassButtonGroup>
  <GlassButtonGroup aria-label="Edit">
    <GlassButtonGroupItem aria-label="Undo"><HugeiconsIcon icon={Undo02Icon} /></GlassButtonGroupItem>
    <GlassButtonGroupItem aria-label="Redo" disabled><HugeiconsIcon icon={Redo02Icon} /></GlassButtonGroupItem>
    <GlassButtonGroupSeparator />
    <GlassButtonGroupItem aria-label="Split"><HugeiconsIcon icon={ScissorsIcon} /></GlassButtonGroupItem>
  </GlassButtonGroup>
  <GlassButton material="tinted" class="bg-blue-600 text-white">Export</GlassButton>
</header>`),
    `<!-- Bad: words where icons belong, three heights in one row, buttons 4 px apart (they melt), -->
<!-- a button faded by hand, a badge holding a sentence and an empty strip in the middle. -->
<header class="flex items-center gap-1 px-2">
  <GlassBadge>draft · saved</GlassBadge>
  <div class="flex-1"></div>
  <GlassButton size="sm">Undo</GlassButton>
  <GlassButton size="lg">Redo</GlassButton>
  <GlassButton class="opacity-40">Split</GlassButton>
</header>`,
    `<!-- Good: the page is as tall as the viewport, the row under the bar takes what is left -->
<!-- (minmax(0, 1fr), so a long list scrolls instead of pushing the page) and every panel scrolls inside itself. -->
<div class="grid h-dvh grid-rows-[auto_minmax(0,1fr)]">
  <Toolbar />
  <main class="grid min-h-0 grid-cols-[280px_minmax(0,1fr)_320px] gap-3 p-3">
    <aside class="min-h-0 overflow-auto rounded-2xl border border-white/10 bg-white/5 p-4"><!-- media --></aside>
    <section class="grid min-h-0 grid-rows-[minmax(0,1fr)_auto] gap-3"><!-- preview, timeline --></section>
    <aside class="min-h-0 overflow-auto rounded-2xl border border-white/10 bg-white/5 p-4"><!-- inspector --></aside>
  </main>
</div>`,
  ],
  button: [file(`import GlassButton from '${LIB}/glass-button.svelte'`, `<GlassButton>Get started</GlassButton>
<GlassButton material="tinted" class="bg-sky-500 text-white">Save</GlassButton>
<GlassButton>
  {#snippet render({ props, children })}<a {...props} href="/docs">{@render children()}</a>{/snippet}
  Read the docs
</GlassButton>`)],
  'action-button': [
    file(`import GlassActionButton from '${LIB}/glass-action-button.svelte'

// Return the promise. An answer that is not ok has to throw: fetch does not.
async function deploy() {
  const answer = await fetch('/api/deploy', { method: 'POST' })
  if (!answer.ok) throw new Error(answer.statusText)
}`, `<GlassActionButton
  material="tinted"
  class="bg-neutral-900 text-white"
  pendingLabel="Deploying"
  successLabel="Deployed"
  onAction={deploy}
>
  Deploy
</GlassActionButton>`),
    file(`import { goto } from '$app/navigation'
import GlassActionButton from '${LIB}/glass-action-button.svelte'

const publish = () => fetch('/api/publish', { method: 'POST' }) // what the page waits on
const sweep = {
  change: () => goto('/published'),                             // what turns the page
  from: 'top' as const,                                         // or bottom, left, right, center
  colors: ['#cb30e0', '#ff2d55', '#ff8d28', '#ffcc00'],
}`, `<GlassActionButton pendingLabel="Publishing" successLabel="Published" onAction={publish} {sweep}>
  Publish
</GlassActionButton>`),
  ],
  tabs: [file(`import GlassTabs from '${LIB}/glass-tabs.svelte'

let view = $state('week')
const options = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
]`, `<GlassTabs bind:value={view} aria-label="Range" {options} />`)],
  'tab-bar': [file(`${ICONS}
import { FavouriteIcon, Home03Icon } from '@hugeicons/core-free-icons'
import GlassTabBar from '${LIB}/glass-tab-bar.svelte'
import GlassTabBarPanel from '${LIB}/glass-tab-bar-panel.svelte'

let tab = $state('home')
const icons = { home: Home03Icon, saved: FavouriteIcon }
const items = [
  { value: 'home', label: 'Home' },
  { value: 'saved', label: 'Saved' },
]`, `<GlassTabBar bind:value={tab} aria-label="Sections" {items} class="fixed bottom-6 left-1/2 -translate-x-1/2">
  {#snippet icon({ item })}<HugeiconsIcon icon={icons[item.value as keyof typeof icons]} />{/snippet}
  <GlassTabBarPanel value="home">…</GlassTabBarPanel>
  <GlassTabBarPanel value="saved">…</GlassTabBarPanel>
</GlassTabBar>`)],
  badge: [file(`import GlassBadge from '${LIB}/glass-badge.svelte'`, `<div class="relative">
  <Card />
  <GlassBadge class="absolute -top-2 -right-2">New</GlassBadge>
</div>`)],
  'slide-to-confirm': [file(`import GlassSlideToConfirm from '${LIB}/glass-slide-to-confirm.svelte'

// Return the promise. An answer that is not ok has to throw: fetch does not.
async function send() {
  const answer = await fetch('/api/send', { method: 'POST' })
  if (!answer.ok) throw new Error(answer.statusText)
}`, `<GlassSlideToConfirm
  pendingLabel="Sending"
  successLabel="Sent"
  errorLabel="Not sent, slide to retry"
  onConfirm={send}
>
  Slide to send $240
</GlassSlideToConfirm>`)],
  card: [file(`import GlassCard from '${LIB}/glass-card.svelte'`, `<GlassCard class="w-64 p-5">
  <p class="font-semibold">Wednesday</p>
  <p class="text-sm opacity-60">Design review · 10:00</p>
</GlassCard>

<!-- Something moves behind it: repaint what it bends every frame. -->
<GlassCard live class="size-44 p-4">…</GlassCard>

<!-- Clear glass: sharp, bent at the rim. -->
<GlassCard surface="clear" class="w-64 p-5">…</GlassCard>

<!-- Frostier, and coloured. The colour's opacity is its strength. -->
<GlassCard tintAmount="tinted" tintColor="#0088ff40" class="w-64 p-5">…</GlassCard>`)],
  slider: [file(`import RangeSlider from '${LIB}/controls/range-slider.svelte'

let volume = $state(60)`, `<RangeSlider bind:value={volume} label="Volume" />`)],
  switch: [file(`import Switch from '${LIB}/controls/switch.svelte'

let on = $state(false)`, `<Switch bind:checked={on} label="Notifications" description="Banners and sounds" />`)],
  checkbox: [file(`import Checkbox from '${LIB}/controls/checkbox.svelte'

let remember = $state(true)`, `<Checkbox bind:checked={remember} label="Remember this device" />`)],
  select: [
    file(`import GlassSelect from '${LIB}/glass-select.svelte'

let speed = $state<string | null>(null)
const options = [
  { value: 'standard', label: 'Standard' },
  { value: 'express', label: 'Express' },
  { value: 'pickup', label: 'Pickup', disabled: true },
]`, `<GlassSelect bind:value={speed} label="Delivery" placeholder="Choose a speed" {options} />`),
    ownPopup('', '12', `<div role="menu">
  <MenuItem style="--glass-i: 0">Rename</MenuItem>
  <MenuItem style="--glass-i: 1">Duplicate</MenuItem>
</div>`),
  ],
  'button-group': [
    file(`${ICONS}
import { EllipsisIcon } from '@hugeicons/core-free-icons'
import GlassButtonGroup from '${LIB}/glass-button-group.svelte'
import GlassButtonGroupItem from '${LIB}/glass-button-group-item.svelte'
import GlassButtonGroupSeparator from '${LIB}/glass-button-group-separator.svelte'`, `<GlassButtonGroup aria-label="Message">
  <GlassButtonGroupItem onclick={archive}>Archive</GlassButtonGroupItem>
  <GlassButtonGroupItem onclick={report}>Report</GlassButtonGroupItem>
  <GlassButtonGroupSeparator />
  <GlassButtonGroupItem aria-label="More"><HugeiconsIcon icon={EllipsisIcon} /></GlassButtonGroupItem>
</GlassButtonGroup>`),
    `<GlassButtonGroup aria-label="Message">
  <GlassButtonGroup>
    <GlassButtonGroupItem aria-label="Back" class="px-0"><HugeiconsIcon icon={ArrowLeft02Icon} /></GlassButtonGroupItem>
  </GlassButtonGroup>
  <GlassButtonGroup>
    <GlassButtonGroupItem>Archive</GlassButtonGroupItem>
    <GlassButtonGroupItem>Report</GlassButtonGroupItem>
  </GlassButtonGroup>
</GlassButtonGroup>`,
    `<GlassButtonGroup aria-label="Message">
  <GlassButtonGroup>
    <GlassButtonGroupItem reveal="Back" onclick={back}><HugeiconsIcon icon={ArrowLeft02Icon} /></GlassButtonGroupItem>
  </GlassButtonGroup>
  <GlassButtonGroup>
    <GlassButtonGroupItem>Archive</GlassButtonGroupItem>
    <GlassButtonGroupItem>Report</GlassButtonGroupItem>
  </GlassButtonGroup>
</GlassButtonGroup>`,
  ],
  'dropdown-menu': [
    file(`import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from '${LIB}/glass-dropdown-menu.ts'`, `<GlassDropdownMenu over="center">
  <GlassDropdownMenuTrigger>Options</GlassDropdownMenuTrigger>
  <GlassDropdownMenuContent>
    <GlassDropdownMenuItem onSelect={rename}>Rename</GlassDropdownMenuItem>
    <GlassDropdownMenuItem onSelect={duplicate}>Duplicate</GlassDropdownMenuItem>
    <GlassDropdownMenuSeparator />
    <GlassDropdownMenuItem destructive onSelect={remove}>Delete</GlassDropdownMenuItem>
  </GlassDropdownMenuContent>
</GlassDropdownMenu>`),
    `<GlassDropdownMenu over="center">
  <GlassButtonGroup>
    <GlassDropdownMenuTrigger>
      {#snippet render({ props })}
        <GlassButtonGroupItem {...props} aria-label="More" class="px-0"><HugeiconsIcon icon={EllipsisIcon} /></GlassButtonGroupItem>
      {/snippet}
    </GlassDropdownMenuTrigger>
  </GlassButtonGroup>
  <GlassDropdownMenuContent>
    <GlassDropdownMenuItem>Mark as read</GlassDropdownMenuItem>
    <GlassDropdownMenuItem destructive>Delete</GlassDropdownMenuItem>
  </GlassDropdownMenuContent>
</GlassDropdownMenu>`,
  ],
  popover: [
    file(`import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from '${LIB}/glass-popover.ts'`, `<GlassPopover>
  <GlassPopoverTrigger>Remind me</GlassPopoverTrigger>
  <GlassPopoverContent>
    <GlassPopoverTitle>Remind me</GlassPopoverTitle>
    <GlassPopoverClose onclick={() => remind('hour')}>In an hour</GlassPopoverClose>
    <GlassPopoverClose onclick={() => remind('tomorrow')}>Tomorrow morning</GlassPopoverClose>
  </GlassPopoverContent>
</GlassPopover>`),
    ownPopup("{ opening: 'morph' }", '-48', `<div data-glass-list>
  <MenuItem>Rename</MenuItem>
  <MenuItem>Duplicate</MenuItem>
</div>`),
  ],
  menu: [
    file(`${ICONS}
import { EllipsisIcon } from '@hugeicons/core-free-icons'
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuSeparator,
  GlassMenuTrigger,
} from '${LIB}/glass-menu.ts'`, `<GlassMenu>
  <GlassMenuTrigger aria-label="More" class="w-12 px-0"><HugeiconsIcon icon={EllipsisIcon} /></GlassMenuTrigger>
  <GlassMenuContent align="end">
    <GlassMenuItem onSelect={save}>Save to library</GlassMenuItem>
    <GlassMenuItem onSelect={share}>Share</GlassMenuItem>
    <GlassMenuSeparator />
    <GlassMenuItem destructive onSelect={remove}>Delete</GlassMenuItem>
  </GlassMenuContent>
</GlassMenu>`),
    `<GlassMenuContent>
  <GlassMenuItem>Share</GlassMenuItem>
  <GlassMenuSub>
    <GlassMenuSubTrigger>Move to</GlassMenuSubTrigger>
    <GlassMenuSubContent>
      <GlassMenuItem>Favourites</GlassMenuItem>
      <GlassMenuItem>Archive</GlassMenuItem>
    </GlassMenuSubContent>
  </GlassMenuSub>
</GlassMenuContent>`,
    `<GlassMenu>
  <GlassButtonGroup>
    <GlassMenuTrigger>
      {#snippet render({ props })}
        <GlassButtonGroupItem {...props} aria-label="More" class="px-0"><HugeiconsIcon icon={EllipsisIcon} /></GlassButtonGroupItem>
      {/snippet}
    </GlassMenuTrigger>
  </GlassButtonGroup>
  <GlassMenuContent align="end">
    <GlassMenuItem>Mark as read</GlassMenuItem>
    <GlassMenuItem destructive>Delete</GlassMenuItem>
  </GlassMenuContent>
</GlassMenu>`,
  ],
  search: [
    file(`${ICONS}
import { LayoutGridIcon, UsersIcon } from '@hugeicons/core-free-icons'
import type { GlassSearchLayer } from '${LIB}/glass-search.ts'
import GlassSearch from '${LIB}/glass-search.svelte'

const layers: GlassSearchLayer[] = [
  {
    value: 'apps',
    label: 'Apps',
    icon: apps,
    items: [
      { value: 'notes', label: 'Notes' },
      { value: 'quran', label: 'Quran' },
    ],
  },
  {
    value: 'people',
    label: 'People',
    icon: people,
    items: [{ value: 'muadh', label: 'Muadh ibn Jabal', description: 'Teacher of Yemen' }],
  },
]`, `{#snippet apps()}<HugeiconsIcon icon={LayoutGridIcon} />{/snippet}
{#snippet people()}<HugeiconsIcon icon={UsersIcon} />{/snippet}

<GlassSearch
  label="Search"
  placeholder="Search"
  class="w-full max-w-md"
  {layers}
  onAction={(item, layer) => open(layer.value, item.value)}
/>`),
    file(`const layers: GlassSearchLayer[] = [
  // Known up front: ranked as you type.
  { value: 'apps', label: 'Apps', icon: apps, items },
  // Takes a while: joins the list when it resolves.
  {
    value: 'files',
    label: 'Files',
    icon: folder,
    search: (query, signal) => fetch('/api/files?' + new URLSearchParams({ q: query }), { signal }).then(answer => answer.json()),
  },
]`, `{#snippet apps()}<HugeiconsIcon icon={LayoutGridIcon} />{/snippet}
{#snippet folder()}<HugeiconsIcon icon={Folder01Icon} />{/snippet}`),
  ],
  input: [file(`import { Field, FieldLabel } from '@ui-sdk/svelte/field'
import GlassButton from '${LIB}/glass-button.svelte'
import GlassInput from '${LIB}/glass-input.svelte'
import GlassInputError from '${LIB}/glass-input-error.svelte'`, `<form onsubmit={subscribe}>
  <Field name="email">
    <FieldLabel>Email</FieldLabel>
    <GlassInput type="email" required autocomplete="email" placeholder="you@example.com" clearLabel="Clear email" />
    <GlassInputError match="valueMissing">Enter your email address.</GlassInputError>
    <GlassInputError match="typeMismatch">Enter a valid email address.</GlassInputError>
  </Field>
  <GlassButton type="submit">Subscribe</GlassButton>
</form>`)],
  dialog: [
    file(`import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
} from '${LIB}/glass-dialog.ts'`, `<GlassDialog>
  <GlassDialogTrigger>Archive</GlassDialogTrigger>
  <GlassDialogContent>
    <GlassDialogTitle>Archive this board?</GlassDialogTitle>
    <GlassDialogDescription>It leaves the sidebar. You can bring it back from Settings.</GlassDialogDescription>
    <GlassDialogFooter>
      <GlassDialogClose>Cancel</GlassDialogClose>
      <GlassDialogClose variant="solid" onclick={archive}>Archive</GlassDialogClose>
    </GlassDialogFooter>
  </GlassDialogContent>
</GlassDialog>`),
    file(`import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
} from '${LIB}/glass-dialog.ts'

let name = $state('Board')
const rename = (event: SubmitEvent) => {
  name = String(new FormData(event.currentTarget as HTMLFormElement).get('name'))
}`, `<GlassDialog>
  <GlassDialogTrigger>Rename</GlassDialogTrigger>
  <GlassDialogContent>
    <GlassDialogTitle>Rename Board</GlassDialogTitle>
    <form method="dialog" onsubmit={rename}>
      <input name="name" required value={name}>
      <GlassDialogFooter>
        <GlassDialogClose>Cancel</GlassDialogClose>
        <GlassDialogClose type="submit" variant="solid">Save</GlassDialogClose>
      </GlassDialogFooter>
    </form>
  </GlassDialogContent>
</GlassDialog>`),
    file(`${ICONS}
import { EllipsisIcon } from '@hugeicons/core-free-icons'
import { createDialogController, GlassDialog, GlassDialogContent } from '${LIB}/glass-dialog.ts'
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger } from '${LIB}/glass-menu.ts'

const rename = createDialogController()`, `<GlassMenu>
  <GlassMenuTrigger aria-label="More" class="w-12 px-0"><HugeiconsIcon icon={EllipsisIcon} /></GlassMenuTrigger>
  <GlassMenuContent>
    <GlassMenuItem onSelect={() => rename.open()}>Rename…</GlassMenuItem>
  </GlassMenuContent>
</GlassMenu>

<GlassDialog controller={rename}>
  <GlassDialogContent>…</GlassDialogContent>
</GlassDialog>`),
    file(`import {
  createConfirm,
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogFooter,
  GlassDialogTitle,
} from '${LIB}/glass-dialog.ts'

const ask = createConfirm()

async function remove() {
  if (await ask()) await deleteBoard()
}`, `<GlassDialog alert controller={ask.controller}>
  <GlassDialogContent>
    <GlassDialogTitle>Delete this board?</GlassDialogTitle>
    <GlassDialogFooter>
      <GlassDialogClose>Cancel</GlassDialogClose>
      <GlassDialogClose variant="destructive" value="confirm">Delete</GlassDialogClose>
    </GlassDialogFooter>
  </GlassDialogContent>
</GlassDialog>`),
  ],
  accordion: [
    file(['', '-close', '-content', '-item', '-list', '-next', '-previous', '-trigger'].map(part =>
      `import GlassAccordion${part && part[1]!.toUpperCase() + part.slice(2)} from '${LIB}/glass-accordion${part}.svelte'`).join('\n'), `<GlassAccordion>
  <GlassAccordionPrevious />
  <GlassAccordionNext />

  <GlassAccordionList>
    <GlassAccordionItem value="salah">
      <GlassAccordionTrigger>Salah</GlassAccordionTrigger>
      <GlassAccordionContent>Five prayers a day, facing the Kaaba.</GlassAccordionContent>
    </GlassAccordionItem>
    <GlassAccordionItem value="sawm">
      <GlassAccordionTrigger>Sawm</GlassAccordionTrigger>
      <GlassAccordionContent>The fast of Ramadan, from dawn until sunset.</GlassAccordionContent>
    </GlassAccordionItem>
  </GlassAccordionList>

  <GlassAccordionClose />
</GlassAccordion>`),
    `<GlassAccordion variant="tiles" defaultValue={['hours']}>
  <GlassAccordionItem value="hours">
    <GlassAccordionTrigger>When does the fast begin and end?</GlassAccordionTrigger>
    <GlassAccordionContent>From dawn until sunset.</GlassAccordionContent>
  </GlassAccordionItem>
  <GlassAccordionItem value="fitr">
    <GlassAccordionTrigger>What is zakat al-fitr?</GlassAccordionTrigger>
    <GlassAccordionContent>A charity given before the Eid prayer.</GlassAccordionContent>
  </GlassAccordionItem>
</GlassAccordion>`,
    file(`import GlassAccordion from '${LIB}/glass-accordion.svelte'
import GlassAccordionItem from '${LIB}/glass-accordion-item.svelte'

let open = $state(['profile'])`, `<GlassAccordion bind:value={open} variant="tiles" multiple>
  <GlassAccordionItem value="profile">…</GlassAccordionItem>
  <GlassAccordionItem value="billing">…</GlassAccordionItem>
  <GlassAccordionItem value="team" disabled>…</GlassAccordionItem>
</GlassAccordion>`),
  ],
  toast: [
    file(`import { toast } from '${LIB}/glass-toast-parts.ts'
import GlassToaster from '${LIB}/glass-toaster.svelte'

// From anywhere: a component, a request's callback, plain code.
function save() {
  toast('Event created')
  toast.success('Changes saved', { description: 'Friday at 10:00' })
  toast('Message archived', { action: { label: 'Undo', onAction: restore } })
}`, `<!-- Once, near the root of your app. -->
<GlassToaster />`),
    `const id = toast('Message archived', {
  action: { label: 'Undo', onAction: async () => { await restore() } },
  onDismiss: ({ reason }) => console.log(reason),
})

toast.update(id, { title: 'Message restored', type: 'success' })
toast.dismiss(id) // or toast.dismiss() for every toast`,
    file(`// The lean by itself, for something of your own that arrives (a point of the viewport, CSS px).
import { gatherPage, leanPage } from '${LIB}/glass-gather.ts'

const arrive = () => gatherPage({ x: 640, y: 80 })

// The lean alone, for a page that waits on something it was asked for: you say how far in it is
// (0 to 1 is a toast's own lean; up to 2 is further in) and when it ends. \`keep\` is left as it
// is while the page leans in around it. The ripple is yours to run too: where its crest is, as a
// share of the field (0 to 1), and how strong.
function wait(button: HTMLElement) {
  const page = leanPage({ x: 640, y: 400 }, { keep: button })
  page?.lean(1)
  page?.ripple(0.4, 1)
  page?.end()
}`, `<!-- The page stays still: toasts only come up. -->
<GlassToaster gather={false} />`),
  ],
  'date-reel': [file(`import GlassDateReel from '${LIB}/glass-date-reel.svelte'

let sendAt = $state<string | null>('2026-12-10T09:00')`, `<GlassDateReel bind:value={sendAt} aria-label="Send at" minuteStep={5} />`)],
  sweep: [
    file(`import { goto, preloadData } from '$app/navigation'
import GlassButton from '${LIB}/glass-button.svelte'
import { sweepFrom, sweepPage } from '${LIB}/glass-sweep.ts'

function open(event: MouseEvent) {
  const work = preloadData('/app')     // what the page waits on
  const change = () => goto('/app')    // what turns it
  // false: nothing plays here (reduced motion, no WebGL, no view transitions).
  if (!sweepPage({ ...sweepFrom(event.currentTarget as Element), work, change })) work.then(change)
}`, `<GlassButton onclick={open}>Open the app</GlassButton>`),
    `import { SWEEP, sweepFrom, sweepPage } from '${LIB}/glass-sweep.ts'

// From the back of the wake to its front: deep, vivid, light, pale.
const GREEN = ['#0d4d1e', '#3fae2a', '#86d44a', '#e4f5dc']

// For one call:
sweepPage({ ...sweepFrom(button, 'left'), colors: GREEN, work, change })

// Or once, for every sweep in the app:
SWEEP.from = 'left'
SWEEP.colors = GREEN`,
    file(`import { goto, preloadData } from '$app/navigation'
import { onMount } from 'svelte'
import GlassSlideToConfirm from '${LIB}/glass-slide-to-confirm.svelte'
import { pullPage, sweepFrom, sweepPage } from '${LIB}/glass-sweep.ts'

let slide: HTMLElement
const slider = () => slide.querySelector('[data-glass-value]')

// The page leans in as the thumb is pulled. What it returns stops it.
onMount(() => {
  const control = slider()
  if (control) return pullPage(control)
})

function open() {
  const work = preloadData('/app')
  const change = () => goto('/app')
  const control = slider()
  if (!control || !sweepPage({ ...sweepFrom(control), work, change })) work.then(change)
  return work // the slide shows its spinner until then
}`, `<!-- Room for the thumb's shadow: the page leans in around this box. -->
<div bind:this={slide} data-sweep-keep class="rounded-[80px] px-8 pt-3 pb-16">
  <GlassSlideToConfirm onConfirm={open}>Slide to open</GlassSlideToConfirm>
</div>`),
  ],
}
