import {
  Select, SelectContent, SelectEmpty, SelectGroup, SelectGroupLabel, SelectInput, SelectItem, SelectItemIndicator,
  SelectLabel, SelectList, SelectTrigger, SelectValue,
} from '@ui-sdk/vue/select'
import { matchRanges, matchSegments } from '@ui-sdk/vue/text-match'
import { computed, defineComponent, h, ref, type PropType, type VNodeChild } from 'vue'
import type { GlassTempo } from './engine'
import { GlassPopupAnchor, GlassPopupSurface, useGlassPopup } from './glass-popup'
import type { GlassSurface } from './glass-surface'

export type GlassSelectOption = {
  value: string
  label: VNodeChild
  disabled?: boolean
  /** The heading it stands under. Options of one group stand next to each other. */
  group?: string
}
export type GlassSelectProps = {
  /** Its name, over it; an empty string hides it. Give the select an `aria-label` then, which says what it is for. */
  label?: VNodeChild
  options: GlassSelectOption[]
  value?: string | null
  modelValue?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  placeholder?: string
  /** A field over the options that narrows them as you type; the text is its placeholder and its name (`Search cities`). For a long list. An option whose label is not plain text is found by its text on the page. */
  search?: string
  /** Shown when nothing matches the search. Default `No results`. */
  empty?: VNodeChild
  disabled?: boolean
  name?: string
  tempo?: GlassTempo
  /** Which glass the control is made of: `hybrid`, the kit's own `liquid` or the milky `frosted` (see glass-surface.ts). Default: the nearest GlassSurfaceProvider's, else `hybrid`. */
  surface?: GlassSurface
  className?: string
}

/** Where `query` is in `text`, as UI SDK's own filter finds it: case and accents by the rules of the browser's language. */
const found = (text: string, query: string) => query.trim() ? matchRanges(text, query, 'contains') : []
/** An option's text while something is typed: the letters that match stand out, the rest step back. */
const matched = (text: string, query: string) => {
  const ranges = found(text, query)
  return ranges.length ? matchSegments(text, ranges).map((s, key) => s.match ? s.text : h('span', { key, class: 'opacity-60' }, s.text)) : text
}
const icon = { 'aria-hidden': true, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }

const nullable = String as PropType<string | null>
export const GlassSelect = defineComponent({
  name: 'GlassSelect',
  inheritAttrs: false,
  props: {
    label: null as unknown as PropType<VNodeChild>,
    options: { type: Array as PropType<GlassSelectOption[]>, required: true },
    value: nullable, modelValue: nullable, defaultValue: nullable,
    placeholder: String, search: String, empty: null as unknown as PropType<VNodeChild>,
    disabled: Boolean, name: String,
    tempo: String as PropType<GlassTempo>, surface: String as PropType<GlassSurface>, className: String,
  },
  emits: ['update:modelValue', 'update:value', 'valueChange'],
  setup(props, { slots, attrs, emit }) {
    const popup = useGlassPopup({ matchWidth: true, tempo: () => props.tempo, surface: () => props.surface })
    // The search finds an option by its label and by its group's name. UI SDK keeps the text: `query`
    // only follows it, for the letters that stand out.
    const query = ref('')
    const groups = computed(() => new Map(props.options.map(o => [o.value, o.group ?? ''])))
    const filter = (item: { value: string; label?: string }, typed: string) =>
      !typed.trim() || found(item.label ?? item.value, typed).length > 0 || found(groups.value.get(item.value) ?? '', typed).length > 0
    // Options of one group, next to each other, under its name. `from` is the turn its first option
    // arrives in, and the name with it; the search field comes before them all.
    const runs = computed(() => {
      const runs: { group?: string; from: number; options: GlassSelectOption[] }[] = []
      props.options.forEach((option, i) => {
        const last = runs[runs.length - 1]
        if (last && last.group === option.group) last.options.push(option)
        else runs.push({ group: option.group, from: props.search ? i + 1 : i, options: [option] })
      })
      return runs
    })
    const item = (option: GlassSelectOption, turn: number) => {
      const index = props.search ? turn - 1 : turn
      const { label } = option
      const content = slots.option?.({ option, index }) ?? (props.search && typeof label === 'string'
        ? h('span', { class: 'min-w-0 truncate' }, matched(label, query.value))
        : label)
      return h(SelectItem, {
        key: option.value, value: option.value, disabled: option.disabled,
        label: typeof label === 'string' ? label : undefined,
        style: { '--glass-i': turn },
        class: ['relative flex h-10 cursor-pointer items-center rounded-2xl px-3.5 font-medium outline-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-black/8 data-[selected]:font-semibold dark:data-[highlighted]:bg-white/12', props.search && 'justify-between gap-3'],
      }, () => props.search ? [content, h(SelectItemIndicator, { class: 'shrink-0' }, () =>
        h('svg', { ...icon, 'stroke-width': 2.4, class: 'size-4' }, [h('path', { d: 'm5 12.5 4.5 4.5L19 7.5' })]))] : content)
    }
    const list = () => h(SelectList, { class: ['max-h-72 overflow-y-auto rounded-[18px] outline-none', props.search && 'overscroll-contain'] }, () =>
      runs.value.map(({ group, from, options }) => {
        const items = () => options.map((option, i) => item(option, from + i))
        return group ? h(SelectGroup, { key: group + ' ' + options[0].value }, () => [
          h(SelectGroupLabel, {
            'data-glass-item': '', style: { '--glass-i': from, '--glass-base': 0.55 },
            class: 'px-3.5 pt-2 pb-1 text-xs font-medium opacity-55 select-none',
          }, () => group),
          items(),
        ]) : items()
      }))
    // One content for the glass to carry: the field and the list arrive and leave together.
    const searched = (search: string) => h('div', { 'data-glass-list': '' }, [
      h('div', { 'data-glass-item': '', style: { '--glass-i': 0 } }, [
        h('div', { class: 'flex h-10 items-center gap-2.5 px-3.5' }, [
          h('svg', { ...icon, class: 'size-4 shrink-0 opacity-60' }, [h('circle', { cx: 11, cy: 11, r: 7 }), h('path', { d: 'm20 20-4-4' })]),
          h(SelectInput, {
            'aria-label': search, placeholder: search, autocomplete: 'off', autocorrect: 'off', spellcheck: false,
            class: 'h-full min-w-0 flex-1 bg-transparent font-medium text-[16px] outline-none placeholder:font-normal placeholder:text-current/60 sm:text-[15px]',
          }),
        ]),
        h('div', { 'aria-hidden': true, class: 'mx-3.5 mb-1.5 h-px bg-current/10' }),
      ]),
      list(),
      // On the page at all times, empty while something matches, so that its message is announced: it takes room only with one.
      h(SelectEmpty, { class: 'text-center text-sm opacity-60 not-empty:px-4 not-empty:py-6' }, () => slots.empty?.() ?? props.empty ?? 'No results'),
    ])
    return () => {
      const { class: classes, style, 'aria-label': name, 'aria-labelledby': namedBy, ...rest } = attrs
      const label = slots.label?.() ?? props.label
      const hidden = label == null || label === '' || typeof label === 'boolean'
      return h(Select, {
        ...rest,
        value: props.modelValue === undefined ? props.value : props.modelValue,
        defaultValue: props.defaultValue,
        placeholder: props.placeholder,
        disabled: props.disabled,
        name: props.name,
        ...(props.search ? { filter, onQueryChange: (next: string) => { query.value = next } } : {}),
        onValueChange: (next: unknown) => emit('valueChange', next ?? null),
        'onUpdate:modelValue': (next: unknown) => {
          emit('update:modelValue', next ?? null)
          emit('update:value', next ?? null)
        },
      }, () => [
        h('div', { class: ['flex w-64 flex-col gap-2', classes, props.className], style }, [
          !hidden && h(SelectLabel, { class: 'text-sm font-medium text-neutral-900 dark:text-white' }, () => label),
          h(SelectTrigger, {
            'data-glass-host': '', 'aria-label': name as string | undefined, 'aria-labelledby': namedBy as string | undefined,
            class: 'flex h-12 w-full cursor-pointer items-center justify-between rounded-full border border-black/10 bg-white/60 ps-5 pe-4 text-[15px] font-medium text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
          }, () => [
            h(GlassPopupAnchor, { popup }),
            h(SelectValue, {}, slots.value ? { default: slots.value } : {}),
            h('svg', { ...icon, class: 'size-4 shrink-0 opacity-60' }, [h('path', { d: 'm6 9 6 6 6-6' })]),
          ]),
        ]),
        h(SelectContent, {
          'data-glass-popup': '', 'data-glass-skip': '', sideOffset: 12,
          class: 'w-(--anchor-width) rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
        }, () => [
          h(GlassPopupSurface, { popup }),
          props.search ? searched(props.search) : list(),
        ]),
      ])
    }
  },
})

export default GlassSelect
