<script setup lang="ts">
/** What a card of this section stands on: keys or ripples. Brighter around the pointer. */
defineProps<{ kind: 'keys' | 'ripples' }>()
const id = useId()
</script>
<template>
  <div aria-hidden="true" class="pattern pointer-events-none absolute inset-0" :class="kind">
    <svg v-for="layer in ['base', 'glow']" :key="layer" :class="layer" class="absolute inset-0 size-full" fill="none" stroke="currentColor">
      <defs>
        <pattern v-if="kind === 'keys'" :id="id + layer" width="128" height="128" patternUnits="userSpaceOnUse"><rect x="4.5" y="4.5" width="55" height="55" rx="15" /><rect x="68.5" y="4.5" width="55" height="55" rx="15" /><rect x="-27.5" y="68.5" width="55" height="55" rx="15" /><rect x="36.5" y="68.5" width="55" height="55" rx="15" /><rect x="100.5" y="68.5" width="55" height="55" rx="15" /></pattern>
      </defs>
      <svg v-if="kind === 'ripples'" x="50%" y="50%" overflow="visible"><rect v-for="n in 9" :key="n" :x="-66 - n * 34" :y="-32 - n * 34" :width="132 + n * 68" :height="64 + n * 68" :rx="32 + n * 34" :opacity="1.05 - n * 0.1" /></svg>
      <rect v-else width="100%" height="100%" stroke="none" :fill="`url(#${id + layer})`" />
    </svg>
  </div>
</template>
<style scoped>
.pattern { color: var(--foreground) }
.base { opacity: 0.075; mask-image: var(--fade) }
.glow { opacity: 0; mask-image: radial-gradient(190px at var(--x, 50%) var(--y, 50%), #000, transparent); transition: opacity 400ms }
:global(.lit:hover .pattern .glow) { opacity: 0.2 }
[data-theme=dark] .base { opacity: 0.1 }
.keys { --fade: linear-gradient(100deg, transparent 42%, #000 82%) }
.ripples { --fade: radial-gradient(330px 270px, #000 25%, transparent) }
@media (max-width: 47.99rem) { .keys { --fade: linear-gradient(transparent 42%, #000 85%) } }
</style>
