import { ref, watch, type Ref } from 'vue'

/** Whether an element is laid out right to left. */
export const isRtl = (el: Element | null | undefined) => !!el && getComputedStyle(el).direction === 'rtl'

const readers = new Set<() => void>()
let watching: MutationObserver | undefined

/** `isRtl` as a ref, for glass that is drawn or measured by script. It follows a `dir` that changes anywhere on the page. */
export function useRtl(el: Ref<Element | null | undefined>) {
  const rtl = ref(false)
  watch(el, (node, _, cleanup) => {
    if (!node) return
    const read = () => { rtl.value = isRtl(node) }
    read()
    readers.add(read)
    if (!watching) {
      watching = new MutationObserver(() => readers.forEach(run => run()))
      watching.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'], subtree: true })
    }
    cleanup(() => {
      readers.delete(read)
      if (readers.size) return
      watching?.disconnect()
      watching = undefined
    })
  }, { immediate: true, flush: 'post' })
  return rtl
}

/** The digits of a text in those of a locale (`fa` writes ۰–۹). The rest of it, and a text without a locale, stay as they are. */
export function localDigits(text: string, locales?: Intl.LocalesArgument) {
  if (!locales) return text
  const format = new Intl.NumberFormat(locales, { useGrouping: false })
  return text.replace(/\d/g, digit => format.format(+digit))
}

/** Scripts whose letters join: cut apart, they would lose their shapes. */
const JOINED = /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Mandaic}\p{Script=Nko}\p{Script=Mongolian}]/u

/**
 * The pieces a text arrives in, one after the other: its letters, or its words where letters join.
 * Pieces are boxes of their own, which take the order of the page and not of the text: put
 * `dir="auto"` on what holds them.
 */
export const pieces = (text: string) => JOINED.test(text) ? text.split(/(\s+)/).filter(Boolean) : Array.from(text)
