<script setup lang="ts">
/** The end of the landing page: one command to copy, for a terminal or for a coding agent. */
import { AGENTS } from './agents'
import { GlassButton } from '../components/liquid-glass/glass-button'
import { frameworks } from './frameworks'
import { agentPrompt, homeOf, installCommand, PACKAGE_MANAGERS, PM_KEY, type PackageManager } from './i18n'
import InstallLabel from './InstallLabel.vue'
import InstallRings from './InstallRings.vue'
import TurningText from './TurningText.vue'
import { playCopy, wakeSound } from './sound'
import { useSite } from './useSite'

const { ui, doc, link, framework } = useSite()
const pm = useState<PackageManager>('pm', () => 'npm')
/** The agent it is for. Null: a terminal. */
const agent = ref<string | null>(null)
const copied = ref(false)
const pill = ref<HTMLElement>(), light = ref<HTMLElement>(), rings = ref<InstanceType<typeof InstallRings>>()
const text = computed(() => agent.value ? agentPrompt(pm.value, framework.value) : installCommand('liquid-glass', pm.value, framework.value))
/** The command without its version and address, so it fits on one line. */
const short = computed(() => agent.value ? ui.value.install.prompt : text.value.replace(/@[\d.]+(?= add)/, '').replace(/https?:\/\/.*\//, '').replace(' --bun', '').replace('.json', ''))
const state = reactive({ short, copied })
const title = computed(() => !copied.value ? ui.value.install.title : agent.value ? ui.value.install.paste.replace('{agent}', agent.value) : ui.value.install.done)
let timer = 0
onMounted(() => {
  try { pm.value = PACKAGE_MANAGERS.find(name => name === localStorage.getItem(PM_KEY)) ?? pm.value } catch {}
})
onBeforeUnmount(() => clearTimeout(timer))
function terminal(name: PackageManager) {
  pm.value = name
  agent.value = null
  copied.value = false
  try { localStorage.setItem(PM_KEY, name) } catch {}
}
function choose(name: string) {
  agent.value = name
  copied.value = false
}
async function copy(event: MouseEvent) {
  wakeSound()
  try { await navigator.clipboard.writeText(text.value) } catch { window.prompt(ui.value.install.copy, text.value); return }
  copied.value = true
  clearTimeout(timer)
  timer = window.setTimeout(() => { copied.value = false }, 2600)
  // (A press from the keyboard has no place: the wave begins in the middle.)
  if (event.detail) rings.value?.send(event.clientX, event.clientY)
  else rings.value?.send()
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = pill.value!.getBoundingClientRect()
  playCopy(event.detail ? Math.max(-1, Math.min(1, (event.clientX - box.left) / box.width * 2 - 1)) : 0)
  light.value?.animate([{ scale: 1, filter: 'saturate(1)' }, { scale: 1.16, filter: 'saturate(1.7)', offset: 0.22 }, { scale: 1, filter: 'saturate(1)' }], { duration: 1500, easing: 'ease-out' })
}
</script>

<template>
  <div class="relative isolate flex min-h-[780px] flex-col items-center justify-center overflow-x-clip px-5 py-28 text-center" :data-rings="rings?.ready || undefined">
    <InstallRings ref="rings" :pill="pill" />
    <h2 class="flex items-end justify-center max-sm:min-h-[2em] font-display text-[clamp(40px,6.2vw,88px)] leading-none tracking-[-0.03em]" aria-live="polite"><TurningText :text="title" class="text-balance" /></h2>
    <div ref="pill" class="relative mt-14 w-full max-w-[600px]">
      <div ref="light" aria-hidden="true" class="light" />
      <div aria-hidden="true" class="rings"><i v-for="n in 12" :key="n" :style="{ '--n': n }" /></div>
      <GlassButton size="xl" class="pill h-[76px]! w-full! p-0!" :aria-label="`${ui.install.copy}: ${text}`" @click="copy">
        <InstallLabel :state="state" />
      </GlassButton>
    </div>
    <div role="group" :aria-label="ui.install.by" class="mt-[27px] flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
      <div class="flex">
        <button v-for="name in PACKAGE_MANAGERS" :key="name" type="button" class="pick px-3 font-mono text-[15px]" :aria-pressed="!agent && pm === name" @click="terminal(name)">{{ name }}</button>
      </div>
      <span aria-hidden="true" class="h-5 w-px bg-border-strong max-sm:hidden" />
      <div class="flex">
        <button v-for="a in AGENTS" :key="a.name" type="button" class="pick w-11" :aria-label="a.name" :title="a.name" :aria-pressed="agent === a.name" @click="choose(a.name)"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="mx-auto size-[21px]"><path :d="a.path" /></svg></button>
      </div>
    </div>
    <p class="mt-[51px] flex flex-wrap justify-center gap-x-5 gap-y-4 text-[15px] leading-6 text-muted-foreground"><span class="max-sm:w-full">{{ ui.install.needs[framework] }}</span><NuxtLink :to="doc('installation')" class="text-foreground underline underline-offset-4">{{ ui.install.other }}</NuxtLink><NuxtLink :to="doc('ai')" class="text-foreground underline underline-offset-4">{{ ui.install.agents }}</NuxtLink><NuxtLink v-for="f in frameworks.filter(f => f.id && f.id !== framework)" :key="f.name" :to="link(homeOf(f.id!))" class="text-foreground underline underline-offset-4">{{ ui.docs.forFramework.replace('{name}', f.name) }}</NuxtLink></p>
  </div>
</template>

<style scoped>
/* Everything is measured from the pill, so its rings are round it at every width. */
.light, .rings { position: absolute; z-index: -1; pointer-events: none }
.light { inset: -230px -300px; background: radial-gradient(closest-side at 30% 50%, rgb(255 168 105 / 0.34), transparent), radial-gradient(closest-side at 70% 50%, rgb(70 150 255 / 0.36), transparent); mask-image: radial-gradient(closest-side, #000 20%, transparent) }
[data-theme=dark] .light { opacity: 0.8 }
.rings { z-index: -3; inset: -600px; mask-image: radial-gradient(closest-side, #000 40%, transparent) }
.rings i { position: absolute; inset: calc(616px - var(--n) * 40px); border: 1px solid var(--foreground); border-radius: 999px; opacity: calc(0.15 - var(--n) * 0.009) }
/* Until the canvas draws them, and where it cannot. */
[data-rings] .rings { display: none }
/* The rows under the button stand between two rings, which are 40px apart, so no line runs through one. */
.pick { height: 34px; border-radius: 999px; color: var(--muted-foreground); transition: color 150ms, background 150ms }
.pick:hover { color: var(--foreground) }
.pick[aria-pressed=true] { color: var(--foreground); background: color-mix(in oklab, var(--foreground) 9%, transparent) }
</style>
