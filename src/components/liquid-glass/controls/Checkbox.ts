import { Checkbox as CheckboxControl } from '@ui-sdk/vue/checkbox'
import { defineComponent, h, ref, useId, type PropType } from 'vue'

import { roundRect, scaleOptics } from './glass/draw'
import { PRESS, pressedLens, saturate, sliderOptics, stepSpring, type Spring } from './glass/physics'
import type { Box } from './glass/runtime'
import { glassTokens, type GlassTokens } from './glass/tokens'
import { useGlassCanvas } from './glass/useGlassCanvas'
import { focusRing, toggleProps, toggleLabel, useSyncedState, type Theme } from './shared'

export type CheckboxProps = {
  defaultChecked?: boolean
  modelValue?: boolean
  checked?: boolean
  onChange?: (checked: boolean) => void
  label?: string
  description?: string
  theme?: Theme
  /** Colour of the box while checked: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
  color?: string
  shape?: 'rounded' | 'circle'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  /** Submits with the form around it under this name while checked. */
  name?: string
  /** Lens swell while pressed. */
  swell?: number
}

const boxSizes = { sm: 18, md: 22, lg: 28 }
// A 100-unit glass cap over a recessed box.
const BOX = 100
const MARGIN = { x: 40, top: 40, bottom: 120 }
// The cap overhangs the box and bends it at rest too, so the glass always reads as glass.
const CAP = 1.2
const REST_BEND = 0.55

/** Paints the mark. One function for good, not a new one on every render: a new one is painted again. */
type DrawMark = (ctx: CanvasRenderingContext2D, progress: number, cx: number, cy: number, box: number, tokens: GlassTokens) => void

/** Recessed box, accent fill, then the mark — all beneath the glass. */
function drawBox(
  bg: CanvasRenderingContext2D,
  { x, y, box, r, p, accent, tokens, drawMark }: { x: number; y: number; box: number; r: number; p: number; accent: string; tokens: GlassTokens; drawMark: DrawMark },
): Box {
  roundRect(bg, x, y, box, box, r)
  bg.fillStyle = tokens.well
  bg.fill()
  if (p > 0) {
    bg.save()
    bg.globalAlpha = p
    roundRect(bg, x, y, box, box, r)
    bg.fillStyle = accent
    bg.fill()
    drawMark(bg, p, x + box / 2, y + box / 2, box, tokens)
    bg.restore()
  }
  return [x, y, x + box, y + box]
}

/** Shared by Checkbox and RadioGroup: a glass cap over a recessed box whose mark draws beneath it. */
export function useGlassCap(read: () => {
  box: number
  radius: number
  on: boolean
  pressed: () => boolean
  swell: number
  color?: string
  drawMark: DrawMark
}) {
  const sim = { fill: { x: read().on ? 1 : 0, v: 0 } as Spring, press: { x: 0, v: 0 } as Spring }
  const { canvasRef, ready } = useGlassCanvas(() => {
    const { box, radius, on, pressed, swell, color, drawMark } = read()
    const unit = box / BOX
    const size = { width: (BOX + MARGIN.x * 2) * unit, height: (BOX + MARGIN.top + MARGIN.bottom) * unit }
    return {
      ...size,
      unit,
      cursorLight: true,
      step(dt, reduced) {
        const s = sim
        if (reduced) {
          s.fill = { x: on ? 1 : 0, v: 0 }
          s.press = { x: pressed() ? 1 : 0, v: 0 }
          return false
        }
        const a = stepSpring(s.fill, on ? 1 : 0, 18, 1, dt)
        const b = stepSpring(s.press, pressed() ? 1 : 0, PRESS.omega, PRESS.zeta, dt)
        return a || b
      },
      draw(bg, _fg, tokens, _theme, paint = (painter, values) => void painter(bg, values)) {
        const s = sim
        // (The theme's colours one by one, and not only their table: an app may write its own into it.)
        paint(drawBox, { ...tokens, x: MARGIN.x * unit, y: MARGIN.top * unit, box, r: (radius / BOX) * box, p: saturate(s.fill.x), accent: color ?? tokens.accent, tokens, drawMark })
        const scaled = scaleOptics(sliderOptics, (BOX * CAP * swell) / 120)
        const o = { ...scaled, restRefraction: scaled.refraction * REST_BEND, cornerRadius: radius * CAP * swell }
        const lens = pressedLens(s.press.x, { w: BOX * CAP, h: BOX * CAP }, { w: BOX * CAP * swell, h: BOX * CAP * swell }, 0, o)
        lens.radius = radius * (lens.hy / (BOX / 2))
        return { ...lens, x: MARGIN.x + BOX / 2, y: MARGIN.top + BOX / 2, stretchX: 1, stretchY: 1, shiftX: 0 }
      },
    }
  })
  return () => {
    const { box, radius, on, color } = read()
    const unit = box / BOX
    return [
      !ready.value && h('span', {
        'aria-hidden': true,
        class: ['pointer-events-none absolute inset-0 border', on ? 'border-transparent' : 'border-black/45 dark:border-white/45'],
        style: { backgroundColor: on ? color ?? glassTokens.light.accent : undefined, borderRadius: (radius / BOX) * box + 'px' },
      }, on ? [
        h('svg', { viewBox: '0 0 100 100', fill: 'none', stroke: '#ffffff', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'absolute -inset-px' }, [
          h('path', { d: 'M23 52 42 70 79 30' }),
        ]),
      ] : []),
      h('canvas', {
        ref: canvasRef, 'aria-hidden': true, class: 'pointer-events-none absolute',
        style: {
          left: -MARGIN.x * unit + 'px', top: -MARGIN.top * unit + 'px',
          width: (BOX + MARGIN.x * 2) * unit + 'px', height: (BOX + MARGIN.top + MARGIN.bottom) * unit + 'px',
          visibility: ready.value ? undefined : 'hidden',
        },
      }),
    ]
  }
  }

  /** The check: its stroke draws itself in as the fill arrives. */
  const drawCheck: DrawMark = (ctx, progress, cx, cy, b) => {
    if (progress <= 0.02) return
    const pts = [
      [-0.27, 0.02],
      [-0.08, 0.2],
      [0.29, -0.2],
    ].map(([px, py]) => [cx + px * b, cy + py * b])
    const l1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1])
    const l2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1])
    ctx.save()
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = b * 0.13
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.setLineDash([l1 + l2, l1 + l2])
    ctx.lineDashOffset = (l1 + l2) * (1 - progress)
    ctx.beginPath()
    ctx.moveTo(pts[0][0], pts[0][1])
    ctx.lineTo(pts[1][0], pts[1][1])
    ctx.lineTo(pts[2][0], pts[2][1])
    ctx.stroke()
    ctx.restore()
}

export const Checkbox = defineComponent({
  name: 'Checkbox',
  props: {
    ...toggleProps,
    label: { type: String, default: 'Remember this device' },
    shape: { type: String as PropType<'rounded' | 'circle'>, default: 'rounded' },
    swell: { type: Number, default: 1.18 },
  },
  emits: ['change', 'update:modelValue', 'update:checked'],
  setup(props, { slots, emit }) {
    const id = useId()
    const [on, setOn] = useSyncedState(() => props.modelValue ?? props.checked ?? props.defaultChecked ?? true, value => {
      emit('update:modelValue', value)
      emit('update:checked', value)
      emit('change', value)
    })
    const held = ref(false)
    const release = () => { held.value = false }
    const canvas = useGlassCap(() => ({
      box: boxSizes[props.size], on: on.value,
      radius: props.shape === 'circle' ? BOX / 2 : 30,
      pressed: () => held.value, swell: props.swell, color: props.color,
      drawMark: drawCheck,
    }))
    return () => {
      const box = boxSizes[props.size]
      return h('div', { 'data-glass-control': '', 'data-theme': props.theme, class: 'inline-flex items-start gap-3' }, [
        h(CheckboxControl, {
          id, checked: on.value, name: props.name, disabled: props.disabled,
          'onUpdate:checked': (next: unknown) => setOn(next === true),
          onPointerdown: () => { held.value = true },
          onPointerup: release, onPointerleave: release, onPointercancel: release,
          class: ['relative shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40', focusRing],
          style: { width: box + 'px', height: box + 'px', borderRadius: (props.shape === 'circle' ? box / 2 : box * 0.3) + 'px' },
        }, canvas),
        toggleLabel(id, slots.default?.() ?? props.label, props.description, box),
      ])
    }
  },
})

export default Checkbox
