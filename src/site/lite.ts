/**
 * Phones, tablets and slow computers get the same page at rest: what only moves for the sake of moving
 * stands still, and large pictures are drawn at fewer pixels. The head script marks the ones that can be
 * told from the start, HeroLight the ones whose frames turn out to be late.
 */
export const LITE_KEY = 'liquid-glass-lite'
export const LITE_TEST = 'matchMedia("(pointer: coarse)").matches||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4||!!(navigator.connection&&navigator.connection.saveData)'
export const lite = () => document.documentElement.dataset.lite !== undefined
export function goLite() {
  document.documentElement.dataset.lite = ''
  try { sessionStorage.setItem(LITE_KEY, '1') } catch {}
}
