<script setup lang="ts">
import { GlassCard } from '../components/liquid-glass/glass-card'
import Choice from './Choice.vue'
import CodeBlock from './CodeBlock.vue'
import { useSite } from './useSite'

// Card's two glasses side by side, and what you can say about them as controls. The code is what is on the stage.
const COPY = {
  en: {
    label: 'Card playground', stage: 'Page', light: 'Light', dark: 'Dark', amount: 'Tint', clear: 'Clear', default: 'Default', tinted: 'Tinted',
    adaptive: 'Adaptive', on: 'On', off: 'Off', tint: 'Colour', strength: 'Strength', regular: 'Regular', strong: 'Strong', reset: 'Reset',
    frosted: 'Frosted', sharp: 'Clear', colours: ['Red', 'Orange', 'Green', 'Blue', 'Purple', 'Pink', 'Ink'],
  },
}
const COLOURS = ['#ff3b30', '#ff9500', '#34c759', '#0088ff', '#af52de', '#ff2d55', '#111111']
/** How much a colour takes over the glass, as the alpha of its hex. */
const STRENGTH = { regular: '40', strong: 'b3' }
const STAGE = { light: { background: '#ececee', color: '#17181a' }, dark: { background: '#121315', color: '#f4f4f5' } }
const COLS = 15
const ROWS = 9

const { ui, locale, framework } = useSite()
const t = computed(() => COPY[locale.value])
const code = ref(false)
const theme = ref<'light' | 'dark'>('light')
// The page's own theme until you pick one.
const picked = ref<'light' | 'dark'>()
const stage = computed({ get: () => picked.value ?? theme.value, set: value => { picked.value = value } })
const amount = ref<'clear' | 'default' | 'tinted'>('default')
const adaptive = ref<'on' | 'off'>('on')
const colour = ref<string>()
const strength = ref<'regular' | 'strong'>('strong')
const tintColor = computed(() => colour.value && colour.value + STRENGTH[strength.value])
const cards = ref<HTMLElement>()
let observer: MutationObserver | undefined
onMounted(() => {
  const read = () => { theme.value = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light' }
  read()
  observer = new MutationObserver(read)
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
})
onBeforeUnmount(() => observer?.disconnect())
// The glass reads the colour of the page around it when it is measured. A stage that changes under it is nothing it can see.
watch(stage, () => cards.value?.querySelectorAll('[data-glass-host]').forEach(card => card.dispatchEvent(new Event('glass-measure'))), { flush: 'post' })

/** 1 around the middle of the grid, falling to 0 at its edge. */
function fade(i: number) {
  const distance = Math.hypot((i % COLS - (COLS - 1) / 2) / (COLS / 2), (Math.floor(i / COLS) - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}
const svelte = computed(() => framework.value === 'svelte')
const written = (own: string, indent: string) => {
  const props = [own, tintColor.value && `${svelte.value ? 'tintColor' : 'tint-color'}="${tintColor.value}"`, adaptive.value === 'off' && (svelte.value ? 'adaptive={false}' : ':adaptive="false"'), 'class="size-36 rounded-[32px] p-4"'].filter(Boolean)
  return indent + (props.length < 3 ? `<GlassCard ${props.join(' ')}>…</GlassCard>` : `<GlassCard\n  ${props.join('\n  ')}\n>\n  …\n</GlassCard>`).replaceAll('\n', '\n' + indent)
}
const source = computed(() => {
  const amountProp = amount.value === 'default' ? '' : `${svelte.value ? 'tintAmount' : 'tint-amount'}="${amount.value}"`
  const cards = (indent: string) => written(amountProp, indent) + '\n' + written('surface="clear"', indent)
  return svelte.value ? `<script lang="ts">
  import GlassCard from '#lib/components/liquid-glass/glass-card.svelte'
<\/script>

${cards('')}` : `<script setup lang="ts">
import { GlassCard } from '@/components/liquid-glass/glass-card'
<\/script>

<template>
${cards('  ')}
</template>`
})
</script>

<template>
  <div class="overflow-hidden rounded-2xl border border-border bg-background" role="group" :aria-label="t.label" data-playground>
    <div class="flex min-h-11 flex-wrap items-center gap-1 border-b border-border px-2 py-1.5">
      <button v-for="v in [false, true]" :key="String(v)" type="button" :aria-pressed="code === v" class="h-7 rounded-md px-2.5 text-ui transition-colors duration-150 hover:text-foreground"
        :class="code === v ? 'bg-muted font-medium' : 'text-muted-foreground'" @click="code = v">{{ v ? ui.code.code : ui.code.preview }}</button>
      <Choice v-model="stage" class="ml-auto" :label="t.stage" :options="[['light', t.light], ['dark', t.dark]]" />
    </div>
    <!-- The stage stays mounted so the glass keeps its state when you look at the code. -->
    <div v-show="!code" ref="cards" class="relative isolate flex min-h-[340px] items-center justify-center gap-6 overflow-hidden p-6 sm:gap-8" :style="STAGE[stage]">
      <div aria-hidden="true" class="absolute inset-0">
        <div class="absolute top-1/2 left-1/2 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(15,40px)]">
          <span v-for="i in COLS * ROWS" :key="i" class="relative size-10" :style="{ opacity: fade(i - 1) }">
            <span class="absolute inset-x-0 top-0 h-px" :class="stage === 'dark' ? 'bg-white/10' : 'bg-black/10'" />
            <span class="absolute inset-y-0 left-0 w-px" :class="stage === 'dark' ? 'bg-white/10' : 'bg-black/10'" />
          </span>
        </div>
      </div>
      <figure v-for="sharp in [false, true]" :key="String(sharp)" class="relative flex flex-col items-center gap-3">
        <GlassCard :surface="sharp ? 'clear' : 'frosted'" :tint-amount="sharp ? undefined : amount" :tint-color="tintColor" :adaptive="adaptive === 'on'"
          class="flex size-30 items-end rounded-[32px] p-4 sm:size-36">
          <span aria-hidden="true" class="text-title font-semibold">Aa</span>
        </GlassCard>
        <figcaption class="rounded-full px-2.5 py-0.5 text-ui font-medium" :style="STAGE[stage]">{{ sharp ? t.sharp : t.frosted }}</figcaption>
      </figure>
    </div>
    <CodeBlock v-if="code" :code="source" class="rounded-none! border-0!" />
    <div class="divide-y divide-border border-t border-border [&>div]:flex [&>div]:min-h-12 [&>div]:flex-wrap [&>div]:items-center [&>div]:justify-between [&>div]:gap-x-4 [&>div]:gap-y-2 [&>div]:px-4 [&>div]:py-2.5 [&>div>span]:text-ui [&>div>span]:text-muted-foreground">
      <div><span aria-hidden="true">{{ t.amount }}</span><Choice v-model="amount" :label="t.amount" :options="[['clear', t.clear], ['default', t.default], ['tinted', t.tinted]]" /></div>
      <div><span aria-hidden="true">{{ t.adaptive }}</span><Choice v-model="adaptive" :label="t.adaptive" :options="[['on', t.on], ['off', t.off]]" /></div>
      <div>
        <span aria-hidden="true">{{ t.tint }}</span>
        <div role="group" :aria-label="t.tint" class="flex flex-wrap items-center gap-2">
          <button v-if="colour" type="button" class="link h-6 px-2 text-caption" @click="colour = undefined">{{ t.reset }}</button>
          <button v-for="(hex, i) in COLOURS" :key="hex" type="button" :aria-label="t.colours[i]" :aria-pressed="colour === hex" :style="{ background: hex }"
            class="press size-6 cursor-pointer rounded-full border border-border aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-foreground" @click="colour = hex" />
        </div>
      </div>
      <div v-if="colour"><span aria-hidden="true">{{ t.strength }}</span><Choice v-model="strength" :label="t.strength" :options="[['regular', t.regular], ['strong', t.strong]]" /></div>
    </div>
  </div>
</template>
