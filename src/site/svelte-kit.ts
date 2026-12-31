import kit from '../../.svelte-docs/meta.json'
import type { GlassTempo } from '../components/liquid-glass/engine'
import { useSite } from './useSite'

type Kit = { show: (id: string, target: HTMLElement) => Promise<() => void>; setGlassTempo: (tempo: GlassTempo) => void }

/** The Svelte kit with its examples, built by its own repository (scripts/svelte.mjs) and loaded when first asked for. */
export function useSvelteKit() {
  const url = useSite().resource('/svelte/kit/' + kit.hash + '/index.js')
  return () => import(/* @vite-ignore */ url) as Promise<Kit>
}
