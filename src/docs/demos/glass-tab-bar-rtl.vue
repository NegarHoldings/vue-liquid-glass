<script setup lang="ts">
import { ref } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { CreditCardIcon, SlidersHorizontalIcon } from '@hugeicons/core-free-icons'
import { GlassCounter } from '@/components/liquid-glass/glass-counter'
import { GlassSlideToConfirm } from '@/components/liquid-glass/glass-slide-to-confirm'
import { GlassTabBar, GlassTabBarPanel } from '@/components/liquid-glass/glass-tab-bar'
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { Switch } from '@/components/liquid-glass/controls/Switch'

// `dir="rtl"` is all the components need. `locales` writes their numbers in Persian digits.
const locales = 'fa-IR'
const tab = ref('pay')
const volume = ref(40)
const alerts = ref(true)
const icons = { pay: CreditCardIcon, settings: SlidersHorizontalIcon }
const items = [
  { value: 'pay', label: 'پرداخت' },
  { value: 'settings', label: 'تنظیمات' },
]
const pay = () => new Promise<void>(resolve => setTimeout(resolve, 900))
</script>

<template>
  <div dir="rtl" lang="fa" class="flex w-full max-w-sm flex-col items-center gap-6 py-6 text-neutral-900 dark:text-white">
    <GlassTabBar v-model="tab" :items="items" aria-label="بخش‌ها">
      <template #icon="{ item }"><HugeiconsIcon :icon="icons[item.value as keyof typeof icons]" /></template>
      <GlassTabBarPanel value="pay" class="flex h-56 w-full flex-col items-center justify-center gap-8">
        <p class="text-5xl font-semibold"><GlassCounter :value="1250" :locales="locales" /></p>
        <GlassSlideToConfirm pending-label="در حال پرداخت" success-label="پرداخت شد" :on-confirm="pay">برای پرداخت بکشید</GlassSlideToConfirm>
      </GlassTabBarPanel>
      <GlassTabBarPanel value="settings" class="flex h-56 w-full flex-col justify-center gap-8">
        <RangeSlider v-model="volume" label="بلندی صدا" show-value :locales="locales" />
        <Switch v-model="alerts" label="اعلان‌ها" />
      </GlassTabBarPanel>
    </GlassTabBar>
  </div>
</template>
