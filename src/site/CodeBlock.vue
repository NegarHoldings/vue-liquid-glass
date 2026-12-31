<script setup lang="ts">
import CopyButton from './CopyButton.vue'
const props = defineProps<{ code: string; title?: string }>()
const parts = computed(() => props.code.split(/(\/\/[^\n]*|<!--.*?-->|"[^"\n]*"|'[^'\n]*'|<\/?[\w-]+|(?<=\s)[:@#]?[\w.:-]+(?==["{])|\{[#/@]\w+|\b(?:const|let|function|return|import|from|export|async|await|new|default)\b)/g))
const keyword = /^(?:const|let|function|return|import|from|export|async|await|new|default)$/
function kind(token: string) {
  if (/^\/\/|^<!--/.test(token)) return 'tok-comment'
  if (/^['"]/.test(token)) return 'tok-string'
  if (token.startsWith('<')) return 'tok-tag'
  if (token.startsWith('{')) return 'tok-keyword'
  if (!keyword.test(token)) return 'tok-attr'
  return 'tok-keyword'
}
</script>

<template>
  <div class="min-w-0 overflow-hidden rounded-xl border border-border bg-code">
    <div v-if="title" class="flex h-10 items-center justify-between border-b border-border pr-1.5 pl-4">
      <span class="font-mono text-caption text-muted-foreground">{{ title }}</span>
      <CopyButton :text="code" />
    </div>
    <div class="relative">
      <CopyButton v-if="!title" :text="code" class="absolute top-2 right-2" />
      <pre tabindex="0" class="scroll-area max-h-[520px] overflow-auto px-4 py-3.5 font-mono text-ui leading-[1.7] text-foreground"><code><span v-for="(part, i) in parts" :key="i" :class="i % 2 ? kind(part) : undefined">{{ part }}</span></code></pre>
    </div>
  </div>
</template>
