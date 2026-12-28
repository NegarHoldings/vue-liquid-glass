import { h, onBeforeUnmount, onMounted, type Ref } from 'vue'

export const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n))
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Runs once, when most of an element has come into view. */
export function useSeen(el: Ref<HTMLElement | undefined>, run: () => void) {
  let eye: IntersectionObserver | undefined
  onMounted(() => {
    eye = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { eye?.disconnect(); run() } }, { threshold: 0.6 })
    if (el.value) eye.observe(el.value)
  })
  onBeforeUnmount(() => eye?.disconnect())
}
