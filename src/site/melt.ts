/**
 * Every component shows its plain CSS look until its glass is drawn, and the kit then swaps the two
 * in one frame, which reads as a blink. Here the first swap of each is a short dissolve: the look
 * fades out as the glass fades in over it, and what is written on it never moves or leaves.
 */
const TIME = 380
const LOOK = ['background-color', 'border-color', 'box-shadow', 'backdrop-filter', '-webkit-backdrop-filter']

export function meltGlass() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const met = new WeakSet<Element>()
  const melt = (host: HTMLElement) => {
    met.add(host)
    // Set before the browser works out the new style, so it goes there from the old one. (A
    // transition is the one thing that is above the kit's own `!important`.)
    const own = host.style.transition
    const mine = LOOK.map(name => `${name} ${TIME}ms ease-out`).join(', ')
    host.style.transition = mine
    window.setTimeout(() => { if (host.style.transition) host.style.transition = own }, TIME + 40)
    const mineOnly = (el: Element) => el.closest('[data-glass-host]') === host
    for (const el of host.querySelectorAll('canvas')) if (mineOnly(el)) el.animate([{ opacity: 0 }, {}], { duration: TIME, easing: 'ease-out' })
    for (const el of host.querySelectorAll('[data-glass-fallback]')) if (mineOnly(el)) el.animate([{ visibility: 'visible' }, { visibility: 'visible', opacity: 0 }], { duration: TIME, easing: 'ease-out' })
  }
  new MutationObserver((records) => {
    for (const { target } of records) if (target instanceof HTMLElement && target.hasAttribute('data-glass-ready') && !met.has(target) && target.hasAttribute('data-glass-host')) melt(target)
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-glass-ready'] })
}
