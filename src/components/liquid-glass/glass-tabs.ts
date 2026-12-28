// Vue port of Liquid Glass UI by Bilal Abdullah Gürşen (MIT)
// https://github.com/bilalgursen/liquid-glass
import { SegmentedControl, SegmentedControlItem, type SegmentedControlState } from '@ui-sdk/vue/segmented-control'
import { defineComponent, h, type PropType, type VNodeChild } from 'vue'
import { GlassLayer } from './glass-layer'
import { GlassLens } from './glass-lens'
import { DEFAULT_SURFACE, useSurfacePicker, type GlassSurface } from './glass-surface'

export type GlassTabOption<T extends string = string> = { value: T; label: VNodeChild; icon?: VNodeChild; 'aria-label'?: string }

export type GlassTabsProps<T extends string = string> = {
  options: readonly GlassTabOption<T>[]
  modelValue?: T | null
  value?: T | null
  defaultValue?: T | null
  onValueChange?: (value: T) => void
  'aria-label': string
  /** Side by side (default) or stacked. */
  orientation?: 'horizontal' | 'vertical'
  /** Submits the selected value under this name with the form around it. */
  name?: string
  /** Which glass: the kit's own `liquid`, the milky `frosted`, or `hybrid`, frosted with a brighter rim whose light follows the pointer (see glass-surface.ts). Default: the nearest GlassSurfaceProvider's, else `hybrid` (`liquid` where you tint or tune the glass yourself). */
  surface?: GlassSurface
  size?: 'sm' | 'md' | 'lg'
  /** Classes of the selected (resting) pill; its background colour is the lens colour. */
  highlightClassName?: string
  className?: string
}

/** The lens takes the light of a press, not the track under it. */
const TRACK = { pointerLight: false }

/** Over text the track covers what is behind it as GlassCard does, and the labels are a shade stronger. (Not a track in a colour of yours.) */
const COVERED = '[[data-glass-over-text]&]:bg-neutral-100/90 [[data-glass-over-text]&]:backdrop-blur-[3px] dark:[[data-glass-over-text]&]:bg-neutral-900/90'
const LABEL_OVER_TEXT = '[[data-glass-over-text]_&]:not-hover:text-neutral-600 dark:[[data-glass-over-text]_&]:not-hover:text-neutral-300'

const sizes = {
  sm: 'h-7 px-3 text-xs gap-1.5 [&_svg]:size-3.5',
  md: 'h-8 px-3.5 text-[13px] gap-1.5 [&_svg]:size-4',
  lg: 'h-10 px-4 text-sm gap-2 [&_svg]:size-4',
}

// Outer corners concentric with the pill items (`item half-height + p-1`).
const stacked = {
  sm: 'rounded-[18px]',
  md: 'rounded-[20px]',
  lg: 'rounded-[24px]',
}


export const GlassTabs = defineComponent({
  name: 'GlassTabs',
  props: {
    options: { type: Array as PropType<readonly GlassTabOption[]>, required: true },
    value: String as PropType<string | null>,
    modelValue: String as PropType<string | null>,
    defaultValue: String as PropType<string | null>,
    orientation: { type: String as PropType<'horizontal' | 'vertical'>, default: 'horizontal' },
    name: String,
    size: { type: String as PropType<'sm' | 'md' | 'lg'>, default: 'md' },
    surface: String as PropType<GlassSurface>,
    highlightClassName: String,
    className: { type: String, default: '' },
    disabled: Boolean,
  },
  emits: ['update:modelValue', 'update:value', 'valueChange'],
  setup(props, { attrs, emit, slots }) {
    const pick = useSurfacePicker()
    return () => {
      const { orientation, size, name, className, disabled } = props
      const vertical = orientation === 'vertical'
      const own = `${attrs.class ?? ''} ${className}`
      const coloured = /(^|\s)!?bg-/.test(own)
      // Frosted or hybrid, the track is glass too, and the lens over it bends it. (A track or a highlight in a colour of yours is that of `liquid`.)
      const surface = pick(props.surface, props.highlightClassName || coloured ? 'liquid' : DEFAULT_SURFACE)
      const frosted = surface !== 'liquid'
      const highlight = props.highlightClassName ?? (frosted ? 'bg-black/[0.075] dark:bg-black/[0.34]' : 'bg-white dark:bg-neutral-700')
      const corners = /(^|\s)!?rounded-/.test(own) ? '' : vertical ? stacked[size] : 'rounded-full'
      return h(SegmentedControl, {
        value: props.value, modelValue: props.modelValue, defaultValue: props.defaultValue,
        orientation, name, disabled,
        'data-glass-host': '',
        class: `relative isolate inline-flex ${vertical ? 'flex-col items-stretch' : 'items-center'} gap-1 ${corners} ${frosted ? 'bg-white/70 backdrop-blur-md dark:bg-neutral-800/70' : `bg-black/[0.05] dark:bg-white/[0.08] ${coloured ? '' : COVERED}`} p-1 ${className}`,
        onValueChange: (next: string | null) => {
          if (next === null) return
          emit('valueChange', next)
          emit('update:modelValue', next)
          emit('update:value', next)
        },
      }, {
        default: ({ state }: { state: SegmentedControlState }) => [
          // The glass layer must be the host's first child.
          frosted && h(GlassLayer, { surface, swell: false, optics: TRACK }),
          h(GlassLens, { value: state.value, orientation, disabled, surface }),
          ...props.options.map(option => {
            const selected = option.value === state.value
            return h(SegmentedControlItem, {
              key: option.value, value: option.value, 'aria-label': option['aria-label'],
              class: `relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none [[data-glass-moving]_&]:transition-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0 ${sizes[size]} ${
              frosted
                ? 'text-neutral-900 dark:text-white'
                : selected
                ? 'text-neutral-900 dark:text-white [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400'
                : `text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white ${LABEL_OVER_TEXT}`
            }`,
            }, {
              default: () => [
                selected && h('span', { 'aria-hidden': true, 'data-glass-highlight': '', class: `absolute inset-0 rounded-full [[data-glass-moving]_&]:opacity-0 ${highlight}` }),
                (slots.icon || option.icon) && h('span', { class: 'relative z-20 flex' }, [slots.icon?.({ option, selected }) ?? option.icon]),
                (slots.label || (option.label != null && option.label !== '')) && h('span', { class: 'relative z-20' }, [slots.label?.({ option, selected }) ?? option.label]),
              ],
            })
          }),
        ],
      })
    }
  },
})

export default GlassTabs
