<script setup lang="ts">
import HeroLight from './HeroLight.vue'
import { GlassSlideToConfirm } from '../components/liquid-glass/glass-slide-to-confirm'
import { SWEEP, pullPage, sweepFrom, sweepPage } from '../components/liquid-glass/glass-sweep'
import { LANDING_TURN } from './landing-turn'
import { ENTERED_KEY } from './i18n'
import { playReveal, wakeSound } from './sound'
import Install from './Install.vue'
import Museum from './Museum.vue'
import OutOfWay from './out-of-way/OutOfWay.vue'
import SupportedBy from './SupportedBy.vue'
import { useSite } from './useSite'

const { ui, doc, framework } = useSite()
const slide = ref<HTMLElement>()
const title = ref<HTMLElement>()
const router = useRouter()
const slider = () => slide.value?.querySelector('[data-glass-host][data-glass-value]')
/** The box right around the slide that `pullPage` reads: see below. */
const pull = ref<HTMLElement>()
/** The headline's extra letters are not in the page the server sends: it reads "What a Vue!", or "So Svelte!". */
const letters = ref(0)
let stop: (() => void) | undefined
let timer: number
onMounted(() => {
  const pill = slider()
  letters.value = 4
  if (pill && pull.value) {
    const box = pull.value
    // The page leans in over the last tenth of the pull. A lean is a picture of the page, taken as it
    // begins, and before that the headline is still being drawn out and would be caught halfway.
    const unpull = pullPage(box, LANDING_TURN.from)
    // From a tenth of the way on, so the slide's own idle nudge leaves the headline alone.
    const pulled = new MutationObserver(() => {
      const value = Number(pill.getAttribute('data-glass-value'))
      const way = (value - 10) / 80
      box.dataset.glassValue = String(Math.max(0, value - 90) * 10)
      title.value?.style.setProperty('--pull', String(Math.min(1, Math.max(0, way))))
    })
    pulled.observe(pill, { attributes: true, attributeFilter: ['data-glass-value'] })
    stop = () => { unpull?.(); pulled.disconnect() }
  }
  timer = window.setTimeout(() => {
    document.documentElement.dataset.entered = ''
    try { sessionStorage.setItem(ENTERED_KEY, '1') } catch {}
  }, 2800)
})
onBeforeUnmount(() => { stop?.(); clearTimeout(timer) })
const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
/**
 * Waits until the page leans in. A flick or a key ends the slide before its thumb has arrived, and
 * nothing holds it any more by the time it does: the box is held for it until the lean is there.
 */
async function leaned(pill: Element) {
  const hold = (type: string) => pull.value?.dispatchEvent(new Event(type))
  hold('pointerdown')
  for (let n = 0; n < 40 && Number(pill.getAttribute('data-glass-value')) <= 90; n++) await frame()
  await frame()
  await frame()
  hold('pointerup')
}
async function openDocs() {
  wakeSound()
  const target = doc('introduction')
  const loaded = Promise.all([preloadRouteComponents(target), import('./DocPage.vue')]).catch(() => {})
  const change = async () => {
    await router.push(target)
    await nextTick()
  }
  const pill = slider()
  if (pill) {
    await leaned(pill)
    const work = Promise.all([loaded, new Promise<void>(resolve => window.setTimeout(resolve, SWEEP.gather))])
    let letGo: (() => void) | undefined
    if (sweepPage({ ...sweepFrom(pill, LANDING_TURN.from), ...LANDING_TURN, under: null, work, change: () => { letGo?.(); return change() } })) {
      letGo = playReveal('open', 2)
      return work
    }
  }
  await loaded
  window.setTimeout(change, 520)
}
</script>

<template>
  <main id="main" class="-mt-16">
    <section data-hero class="relative overflow-hidden bg-background">
      <HeroLight />
      <div class="relative mx-auto flex min-h-[max(640px,100svh)] max-w-[1320px] flex-col items-center justify-center px-8 pt-24 pb-52 text-center sm:px-10 sm:pb-60">
        <SupportedBy class="enter mb-6 text-muted-foreground [--d:0s] [--rise:12px]" />
        <!-- Pulling the slide pulls the a: "What" becomes "Whaaaaat", and comes back when it is let go. Svelte's "So" does the same with its o. -->
        <h1 ref="title" class="font-display text-[clamp(44px,14.5vw,84px)] leading-none whitespace-nowrap max-sm:[scale:calc(1-0.24*var(--pull,0))] sm:text-[clamp(84px,11vw,160px)]">
          <span v-if="framework === 'vue'" class="enter -m-6 block p-6 [--d:0s]">Wha<i v-for="n in letters" :key="n" aria-hidden="true" class="pulled" :style="{ '--n': n - 1 }">a</i>t <span class="ml-[0.08em]">a</span> <span class="ml-[0.08em]">Vue!</span></span>
          <span v-else class="enter -m-6 block p-6 [--d:0s]">So<i v-for="n in letters" :key="n" aria-hidden="true" class="pulled" :style="{ '--n': n - 1, '--wide': '0.574em' }">o</i> <span class="ml-[0.08em]">Svelte!</span></span>
        </h1>
        <p class="enter mt-6 max-w-[40ch] sm:max-w-none text-lead leading-relaxed text-balance text-muted-foreground [--d:0.12s] [--rise:12px] sm:text-[19px]">{{ ui.hero.subtitle[framework] }}</p>
        <div ref="slide" @pointerup="wakeSound" class="enter mt-10 flex w-full justify-center [--d:0.2s] [--rise:12px]">
          <div data-sweep-keep class="-mx-20 -mt-12 -mb-28 box-content w-full max-w-sm rounded-[80px] px-20 pt-12 pb-28">
            <div ref="pull" data-glass-value="0">
              <GlassSlideToConfirm size="xl" :fill="false" :pending-label="ui.hero.opening" :success-label="ui.hero.opening" :on-confirm="openDocs">{{ ui.hero.slide }}</GlassSlideToConfirm>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="border-t border-rail">
      <Museum />
    </section>
    <!-- In front of the next section, whose rings reach up behind it. -->
    <section class="relative z-1 border-t border-rail">
      <OutOfWay />
    </section>
    <section id="start">
      <Install />
    </section>
  </main>
</template>
