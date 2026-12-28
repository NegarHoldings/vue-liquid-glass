<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { CropIcon, Cursor01Icon, Layers01Icon, TextIcon } from '@hugeicons/core-free-icons'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'

const tools = [
  {
    value: 'select',
    label: 'Select',
    icon: h(HugeiconsIcon, { icon: Cursor01Icon }),
    hint: 'Move, align and resize layers',
  },
  {
    value: 'crop',
    label: 'Crop',
    icon: h(HugeiconsIcon, { icon: CropIcon }),
    hint: 'Trim frame to 16:9 or 4:5',
  },
  { value: 'text', label: 'Type', icon: h(HugeiconsIcon, { icon: TextIcon }), hint: 'Add heading or caption text' },
  {
    value: 'layers',
    label: 'Layers',
    icon: h(HugeiconsIcon, { icon: Layers01Icon }),
    hint: 'Group, mask and reorder',
  },
]
const tool = ref('select')
const current = computed(() => tools.find((item) => item.value === tool.value)!)
const Title = () => current.value.label
const Hint = () => current.value.hint
</script>

<template>
  <div class="flex items-center gap-8">
    <GlassTabs v-model="tool" orientation="vertical" size="lg" aria-label="Tools" :options="tools" />
    <div class="w-44 rounded-2xl bg-black/[0.04] p-4 dark:bg-white/[0.06]">
      <p class="text-sm font-semibold text-neutral-900 dark:text-white"><Title /></p>
      <p class="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400"><Hint /></p>
    </div>
  </div>
</template>
