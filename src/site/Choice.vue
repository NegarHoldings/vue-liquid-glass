<script setup lang="ts" generic="T extends string">
// One of a few, as native radio buttons drawn as chips: there is always one chosen.
defineProps<{ label: string; options: (readonly [T, string])[] }>()
const model = defineModel<T>({ required: true })
const name = useId()
</script>

<template>
  <div role="radiogroup" :aria-label="label" class="flex flex-wrap items-center gap-0.5">
    <label v-for="[id, text] in options" :key="id" class="press inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-caption whitespace-nowrap text-muted-foreground hover:bg-muted hover:text-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#3291ff]">
      <input v-model="model" type="radio" class="sr-only" :name="name" :value="id"> <slot :id="id">{{ text }}</slot>
    </label>
  </div>
</template>
