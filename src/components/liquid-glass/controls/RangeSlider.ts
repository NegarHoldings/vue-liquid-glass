import { scrubTo } from '@ui-sdk/core/number'
import { Field, FieldLabel } from '@ui-sdk/vue/field'
import { Slider, SliderThumb, SliderTrack } from '@ui-sdk/vue/slider'
import { computed, defineComponent, h, watch, type PropType, type ComponentPublicInstance } from 'vue'

import { GlassCounter } from '../glass-counter'
import { useRtl } from '../glass-direction'
import { drawTrack, scaleOptics } from './glass/draw'
import { PRESS, pressedLens, sliderOptics, stepSpring, saturate, type Spring } from './glass/physics'
import { glassTokens } from './glass/tokens'
import { useGlassCanvas } from './glass/useGlassCanvas'
import { Icon, type IconName } from './Icon'
import { useElementSize, useSyncedState, type Theme } from './shared'

export type RangeSliderProps = {
  modelValue?: number
  defaultValue?: number
  disabled?: boolean
  value?: number
  onChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  /** Submits the value with the form around it under this name. */
  name?: string
  theme?: Theme
  /** Colour of the filled part of the track: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
  color?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  startIcon?: IconName | 'none'
  endIcon?: IconName | 'none'
  showValue?: boolean
  /** The language the value is written in, as Intl.NumberFormat takes it (`fa-IR`: ۴۰). Default: the browser's. */
  locales?: Intl.LocalesArgument
  /** At rest: 1 (default) = a flat white pill, 0 = clear glass. Held, it is always clear glass. */
  restFrost?: number
  /** Size of the lens while held: 1 (default) is the full lens, down to 0.57, where it is no taller than the thumb at rest. Its optics shrink with it. */
  lensScale?: number
  refraction?: number
  dispersion?: number
  rimIntensity?: number
  magnification?: number
  motionStretch?: number
  motionSmoothing?: number
  pressSpeed?: number
  pressBounce?: number
}

// The hero slider's design units (params.ts / engine.ts).
const TRACK = 32
const LENS = { w: 245, h: 120 }
const REST = { w: 132, h: 68 }
const PRESS_LEAD = 22
/** The smallest `lensScale`: a held lens as tall as the thumb at rest. Above 1 it would leave the canvas. */
const MIN_LENS = REST.h / LENS.h
const MARGIN = { x: 80, top: 80, bottom: 220 }
const trackHeights = { sm: 8, md: 12, lg: 18, xl: 26 }

/** The track of a page that reads right to left: filled from its right end. */
const drawTrackRtl = (ctx: CanvasRenderingContext2D, o: Parameters<typeof drawTrack>[1]) => {
  ctx.save()
  ctx.translate(2 * o.x + o.length, 0)
  ctx.scale(-1, 1)
  const [left, top, right, bottom] = drawTrack(ctx, o)
  ctx.restore()
  return [2 * o.x + o.length - right, top, 2 * o.x + o.length - left, bottom] as ReturnType<typeof drawTrack>
}

const iconType = String as PropType<IconName | 'none'>
export const RangeSlider = defineComponent({
  name: 'RangeSlider',
  props: {
    modelValue: Number, defaultValue: Number, value: Number,
    disabled: Boolean, name: String, theme: String as PropType<Theme>, color: String,
    label: { type: String, default: 'Volume' },
    size: { type: String as PropType<keyof typeof trackHeights>, default: 'md' },
    showValue: { type: Boolean, default: true },
    locales: [String, Array, Object] as PropType<Intl.LocalesArgument>,
    startIcon: { type: iconType, default: 'none' },
    endIcon: { type: iconType, default: 'none' },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    restFrost: { type: Number, default: 1 },
    lensScale: { type: Number, default: 1 },
    refraction: { type: Number, default: 37 },
    dispersion: { type: Number, default: 0.12 },
    rimIntensity: { type: Number, default: 0.55 },
    magnification: { type: Number, default: 0 },
    motionStretch: { type: Number, default: 3 },
    motionSmoothing: { type: Number, default: 30 },
    pressSpeed: { type: Number, default: PRESS.omega },
    pressBounce: { type: Number, default: 1 - PRESS.zeta },
  },
  emits: ['change', 'update:modelValue', 'update:value'],
  setup(props, { emit, slots }) {
    const [current, setCurrent] = useSyncedState(() => props.modelValue ?? props.value ?? props.defaultValue ?? 50, value => {
      emit('update:modelValue', value)
      emit('update:value', value)
      emit('change', value)
    })
    const [area, width] = useElementSize()
    const trackRef = (el: Element | ComponentPublicInstance | null) => {
      area.value = (el && '$el' in el ? el.$el : el) as HTMLElement | null
    }
    const fraction = computed(() => props.max > props.min ? saturate((current.value - props.min) / (props.max - props.min)) : 0)
    const sim = { value: { x: fraction.value, v: 0 } as Spring, press: { x: 0, v: 0 } as Spring, stretch: 0, pressed: false }
    // One pointer at a time (a second finger changes nothing). `before`: the value the press found, put back if the browser takes the touch for a scroll before it has moved the thumb.
    let drag: { id: number; startX: number; startFraction: number; before: number; moved: boolean } | null = null

    const geometry = computed(() => {
      const { size, refraction, dispersion, rimIntensity, magnification, lensScale, restFrost } = props
      const unit = trackHeights[size] / TRACK
      const length = Math.max(width.value / unit, 1)
      const scale = Math.min(1, Math.max(MIN_LENS, lensScale)) || 1
      const full = { ...sliderOptics, refraction, dispersion, rimIntensity, magnification }
      // At 1 nothing is scaled: the lens and its optics are the ones the slider has always had.
      const optics = scale === 1 ? full : scaleOptics(full, scale)
      const held = scale === 1 ? LENS : { w: LENS.w * scale, h: LENS.h * scale }

      const glassCenter = () => {
        const s = sim
        const lens = pressedLens(s.press.x, REST, held, restFrost, optics)
        const pc = saturate(s.press.x)
        const inset = lens.hx * (1 - 0.44 * pc)
        // The plain CSS thumb has no springs: it stands where the value is.
        if (!ready.value) return { lens, x: Math.min(length - REST.w / 2, Math.max(REST.w / 2, fraction.value * length)) }
        return { lens, x: Math.min(length - inset, Math.max(inset, s.value.x * length - PRESS_LEAD * scale * pc)) }
      }

      return { unit, length, glassCenter }
    })
    const { canvasRef, invalidate, ready } = useGlassCanvas(() => {
      const { motionSmoothing, motionStretch, pressBounce, pressSpeed, color } = props
      const { unit, length, glassCenter } = geometry.value
      const areaW = width.value, target = fraction.value
      return {
        width: areaW + MARGIN.x * 2 * unit,
        height: (MARGIN.top + MARGIN.bottom) * unit,
        unit,
        cursorLight: true,
        step(dt, reduced) {
          const s = sim
          const pressTarget = s.pressed ? 1 : 0
          if (reduced) {
            s.value = { x: target, v: 0 }
            s.press = { x: pressTarget, v: 0 }
            s.stretch = 0
            return false
          }
          const moving = stepSpring(s.value, target, Math.max(motionSmoothing, 0.01), 1, dt)
          // Velocity-driven squash & stretch
          const speed = s.value.v * length
          const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * motionStretch))
          s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18)
          const zeta = Math.min(1, Math.max(0.05, 1 - pressBounce))
          const pressing = stepSpring(s.press, pressTarget, Math.max(pressSpeed, 0.01), zeta, dt)
          return moving || pressing || Math.abs(s.stretch) > 1e-4
        },
        draw(bg, _fg, tokens, _theme, paint = (painter, values) => void painter(bg, values)) {
          const s = sim
          paint(rtl.value ? drawTrackRtl : drawTrack, {
            x: MARGIN.x * unit,
            y: MARGIN.top * unit,
            length: areaW,
            height: TRACK * unit,
            fillEnd: (MARGIN.x + s.value.x * length) * unit,
            track: tokens.track,
            accent: color ?? tokens.accent,
          })
          const { lens, x } = glassCenter()
          return {
            ...lens,
            x: MARGIN.x + (rtl.value ? length - x : x),
            y: MARGIN.top,
            stretchX: 1 + Math.abs(s.stretch),
            stretchY: 1 - Math.abs(s.stretch) * 0.45,
            shiftX: s.stretch * (rtl.value ? 60 : -60),
            // The resting thumb is a white pill in both themes; it turns to glass only while held.
            frostCenter: '#ffffff',
            frostEdge: '#e9ebef',
          }
        },
      }
    })
    const setFraction = (f: number) => {
      const { min, max } = props
      const step = props.step > 0 ? props.step : 1
      setCurrent(scrubTo(min + saturate(f) * (max - min), { min, max, step }).value)
    }
    const rtl = useRtl(canvasRef)
    // The painter reads it, not the spec: a direction that changes has the glass drawn again.
    watch(rtl, () => invalidate())
    /** How far along the track, from the side it starts at. */
    const along = (e: PointerEvent) => {
      const box = (e.currentTarget as HTMLElement).getBoundingClientRect()
      return rtl.value ? box.right - e.clientX : e.clientX - box.left
    }

    const onPointerDown = (e: PointerEvent) => {
      if (props.disabled || !width.value || e.button !== 0 || drag) return
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      sim.pressed = true
      invalidate()
      const { unit, glassCenter } = geometry.value
      const before = current.value
      const x = along(e)
      const { lens, x: gx } = glassCenter()
      let start = fraction.value
      // Clicked the track rather than the glass: jump there, then drag relative to it.
      if (Math.abs(x / unit - gx) > lens.hx + 8) {
        start = x / width.value
        setFraction(start)
      }
      drag = { id: e.pointerId, startX: x, startFraction: start, before, moved: false }
      e.preventDefault()
    }
    const onPointerMove = (e: PointerEvent) => {
      const d = drag
      if (!d || e.pointerId !== d.id) return
      const dx = along(e) - d.startX
      if (Math.abs(dx) > 3) d.moved = true
      setFraction(d.startFraction + dx / width.value)
    }
    const onPointerUp = (e: PointerEvent) => {
      const d = drag
      if (d && e.pointerId !== d.id) return
      // A touch the page took for a scroll leaves the value as it found it.
      if (d && e.type === 'pointercancel' && !d.moved) setCurrent(d.before)
      drag = null
      sim.pressed = false
      invalidate()
    }


    const icon = (name: IconName | 'none') => name !== 'none' && h(Icon, {
      name, size: Math.max(14, trackHeights[props.size] + 4), class: 'relative z-10',
    })
    return () => {
      const { min, max, step, label, showValue, theme, startIcon, endIcon, name, disabled } = props
      const { unit } = geometry.value
      const areaH = REST.h * unit + 8
      return h(Field, { 'data-glass-control': '', 'data-theme': theme, class: 'flex w-full max-w-md flex-col gap-2' }, () => [
        (label || slots.default || showValue) && h('div', { class: 'flex items-center justify-between px-1 text-[13px] font-medium' }, [
          h(FieldLabel, { class: 'text-neutral-900 dark:text-white' }, () => slots.default?.() ?? label),
          showValue && h(GlassCounter, { value: current.value, format: { maximumFractionDigits: 20 }, locales: props.locales, follow: true, class: 'text-neutral-500' }),
        ]),
        h(Slider, {
          value: current.value, 'onUpdate:value': (next: number | number[]) => setCurrent(Array.isArray(next) ? next[0] : next),
          min, max, step, largeStep: (max - min) / 10, name, disabled,
          class: ['flex items-center gap-4 text-neutral-500', disabled && 'opacity-40'],
        }, () => [
          icon(startIcon),
          h(SliderTrack, {
            ref: trackRef, onPointerdown: onPointerDown, onPointermove: onPointerMove,
            onPointerup: onPointerUp, onPointercancel: onPointerUp,
            class: 'relative flex-1 cursor-grab touch-pan-y [-webkit-tap-highlight-color:transparent] rounded-full select-none active:cursor-grabbing has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#3291FF]', style: { height: areaH + 'px' },
          }, () => [
            !ready.value && h('span', { 'aria-hidden': true, class: 'pointer-events-none absolute inset-0' }, [
              h('span', { class: 'absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-[#c6c5c9] dark:bg-[#34353b]', style: { height: TRACK * unit + 'px' } }, [
                h('span', { class: 'absolute inset-y-0 start-0 rounded-full', style: { width: fraction.value * 100 + '%', background: props.color ?? glassTokens.light.accent } }),
              ]),
              h('span', {
                class: 'absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/10 bg-white rtl:translate-x-1/2',
                style: {
                  insetInlineStart: `clamp(${(REST.w * unit) / 2}px, ${fraction.value * 100}%, calc(100% - ${(REST.w * unit) / 2}px))`,
                  width: REST.w * unit + 'px', height: REST.h * unit + 'px',
                },
              }),
            ]),
            h('canvas', { ref: canvasRef, 'aria-hidden': true, class: 'pointer-events-none absolute', style: {
              left: -MARGIN.x * unit + 'px', top: areaH / 2 - MARGIN.top * unit + 'px',
              width: width.value + MARGIN.x * 2 * unit + 'px', height: (MARGIN.top + MARGIN.bottom) * unit + 'px',
              visibility: ready.value ? undefined : 'hidden',
            } }),
            h(SliderThumb, { class: 'pointer-events-none size-px' }),
          ]),
          icon(endIcon),
        ]),
      ])
    }
  },
})
export default RangeSlider
