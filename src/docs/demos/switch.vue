<script setup lang="ts">
import { ref } from 'vue'
import { Switch } from '@/components/liquid-glass/controls/Switch'

const on = ref(true)
</script>

<template>
  <Switch v-model="on" label="Notifications" description="Banners and sounds" />
</template>
