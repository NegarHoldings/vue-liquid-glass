<script setup lang="ts">
import { useSite } from '../useSite'
import Bead from './Bead.vue'
import Fallback from './Fallback.vue'
import Keys from './Keys.vue'
import Pattern from './Pattern.vue'

const { ui } = useSite()
/** Where the pointer is over a card, for the light on its pattern. */
function light(e: PointerEvent) {
  const el = (e.currentTarget as HTMLElement).querySelector<HTMLElement>('.pattern')!, r = el.getBoundingClientRect()
  el.style.setProperty('--x', `${e.clientX - r.left}px`)
  el.style.setProperty('--y', `${e.clientY - r.top}px`)
}
</script>

<template>
  <div class="mx-auto max-w-[1320px] px-5 py-24 sm:px-10 sm:py-32">
    <h2 class="page-title text-center">{{ ui.facts.title }}</h2>
    <div class="mt-14 grid gap-5 md:grid-cols-2">
      <section class="tile lit grid items-center gap-10 md:col-span-2 md:min-h-[360px] md:grid-cols-2" @pointermove="light">
        <Pattern kind="keys" />
        <div class="relative">
          <h3 class="font-display text-[clamp(28px,3.4vw,44px)] leading-tight">{{ ui.facts.keyboard.title }}</h3>
          <p class="mt-2 max-w-[36ch] text-[18px] text-pretty text-muted-foreground">{{ ui.facts.keyboard.body }}</p>
        </div>
        <Keys class="relative" />
      </section>
      <section class="tile flex min-h-[460px] flex-col justify-end">
        <Bead />
        <h3 class="relative font-display text-2xl">{{ ui.facts.rest.title }}</h3>
        <p class="relative mt-2 text-pretty text-muted-foreground">{{ ui.facts.rest.body }}</p>
      </section>
      <section class="tile lit flex min-h-[460px] flex-col" @pointermove="light">
        <div class="relative grid flex-1 place-items-center"><Fallback><Pattern kind="ripples" class="!-inset-[400px]" /></Fallback></div>
        <h3 class="relative mt-8 font-display text-2xl">{{ ui.facts.css.title }}</h3>
        <p class="relative mt-2 text-pretty text-muted-foreground">{{ ui.facts.css.body }}</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.tile { position: relative; overflow: hidden; border-radius: 32px; font-size: 16px; line-height: 1.5; padding: 2rem; background: linear-gradient(#f7f7f8, #f2f2f4) }
[data-theme=dark] .tile { background: radial-gradient(90% 70% at 50% 0, color-mix(in oklab, var(--foreground) 9%, var(--stage)), var(--stage)) }
@media (min-width: 48rem) { .tile { padding: 2.5rem } .tile:first-child { padding: 3.5rem } }
</style>
