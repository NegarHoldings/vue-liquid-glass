<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { ChevronDownIcon, CopyIcon, GitBranchIcon } from '@hugeicons/core-free-icons'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassButtonGroupText,
} from '@/components/liquid-glass/glass-button-group'

const sizes = ['sm', 'md', 'lg'] as const
</script>

<template>
  <div class="flex flex-col items-center gap-10">
    <div class="flex flex-wrap items-center justify-center gap-4">
      <GlassButtonGroup size="lg">
        <GlassButtonGroupItem>Follow</GlassButtonGroupItem>
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem aria-label="Follow options">
          <HugeiconsIcon :icon="ChevronDownIcon" />
        </GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassButtonGroup size="lg">
        <GlassButtonGroupText>
          <HugeiconsIcon :icon="GitBranchIcon" />
          main
        </GlassButtonGroupText>
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem>
          <HugeiconsIcon :icon="CopyIcon" />
          Copy
        </GlassButtonGroupItem>
      </GlassButtonGroup>
    </div>
    <div class="flex flex-wrap items-center justify-center gap-4">
      <GlassButtonGroup v-for="size in sizes" :key="size" :size="size">
        <GlassButtonGroupItem>Cut</GlassButtonGroupItem>
        <GlassButtonGroupItem>Copy</GlassButtonGroupItem>
        <GlassButtonGroupItem>Paste</GlassButtonGroupItem>
      </GlassButtonGroup>
    </div>
  </div>
</template>
