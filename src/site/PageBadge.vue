<script setup lang="ts">
import { badgeOf } from '../docs/changelog'
import KindPill from './KindPill.vue'
import { useSite } from './useSite'

const props = defineProps<{ slug: string }>()
const { ui } = useSite()
const badge = computed(() => badgeOf(props.slug))
</script>

<template>
  <KindPill v-if="badge" size="sm" :kind="badge === 'new' ? 'new' : 'improved'" :label="badge === 'new' ? ui.docs.badgeNew : ui.docs.badgeUpdated" />
</template>
