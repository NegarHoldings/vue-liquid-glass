<script setup lang="ts">
import CopyButton from './CopyButton.vue'
import { installCommand, PACKAGE_MANAGERS, PM_KEY, type PackageManager } from './i18n'
import { useSite } from './useSite'

// `npx shadcn-vue add …` (`shadcn-svelte` on Svelte's pages) for each package manager. One choice for the whole site, kept across visits.
// The command wraps instead of scrolling out of sight, so the whole address is always readable.
defineProps<{ item: string }>()
const { ui, framework } = useSite()
const pm = useState<PackageManager>('pm', () => 'npm')
const id = useId()
const tabs = ref<HTMLElement>()
onMounted(() => {
  try {
    pm.value = PACKAGE_MANAGERS.find(name => name === localStorage.getItem(PM_KEY)) ?? pm.value
  } catch {}
})
function choose(name: PackageManager) {
  pm.value = name
  try { localStorage.setItem(PM_KEY, name) } catch {}
}
function move(event: KeyboardEvent) {
  const at = PACKAGE_MANAGERS.indexOf(pm.value), last = PACKAGE_MANAGERS.length - 1
  const to = { ArrowLeft: at ? at - 1 : last, ArrowRight: at === last ? 0 : at + 1, Home: 0, End: last }[event.key]
  if (to === undefined) return
  event.preventDefault()
  choose(PACKAGE_MANAGERS[to]!)
  tabs.value?.querySelectorAll('button')[to]?.focus()
}
</script>

<template>
  <div class="min-w-0 overflow-hidden rounded-xl border border-border bg-code">
    <div class="flex h-10 items-center gap-1 border-b border-border pr-1.5 pl-2">
      <div ref="tabs" role="tablist" :aria-label="ui.code.packageManager" class="inline-flex items-center gap-0.5" @keydown="move">
        <button v-for="name in PACKAGE_MANAGERS" :id="id + '-tab-' + name" :key="name" type="button" role="tab" :aria-selected="pm === name" :aria-controls="id + '-panel'" :tabindex="pm === name ? 0 : -1"
          class="h-7 rounded-md px-2 font-mono text-caption transition-colors duration-150 hover:text-foreground"
          :class="pm === name ? 'bg-muted text-foreground' : 'text-muted-foreground'" @click="choose(name)">{{ name }}</button>
      </div>
      <CopyButton :text="installCommand(item, pm, framework)" class="ml-auto" />
    </div>
    <div :id="id + '-panel'" role="tabpanel" :aria-labelledby="id + '-tab-' + pm" class="flex min-w-0 items-baseline gap-3 px-4 py-3">
      <span aria-hidden="true" class="font-mono text-ui text-muted-foreground select-none">$</span>
      <code class="min-w-0 flex-1 font-mono text-ui whitespace-pre-wrap text-foreground wrap-anywhere">{{ installCommand(item, pm, framework) }}</code>
    </div>
  </div>
</template>
